import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProductsQueryKey, type Product, useCreateProduct, useDeleteProduct, useGetProducts, useUpdateProduct } from "@workspace/api-client-react";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { categories } from "@/constants/grocery";
import { useColors } from "@/hooks/useColors";

const defaultImage = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80";

export default function AdminScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const products = useGetProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const [editing, setEditing] = useState<Product | null>(null);
  const [name, setName] = useState("Greek Yogurt");
  const [category, setCategory] = useState(categories[1]);
  const [price, setPrice] = useState("120");
  const [stock, setStock] = useState("50");

  function startEdit(product: Product) {
    setEditing(product);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setStock(String(product.stock));
  }

  async function save() {
    const data = { name, category, price: Number(price), imageUrl: editing?.imageUrl ?? defaultImage, rating: editing?.rating ?? 4.5, stock: Number(stock) };
    if (editing) await updateProduct.mutateAsync({ id: editing.id, data });
    else await createProduct.mutateAsync({ data });
    setEditing(null);
    await queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
  }

  async function remove(product: Product) {
    await deleteProduct.mutateAsync({ id: product.id });
    await queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
  }

  return (
    <KeyboardAwareScrollViewCompat contentContainerStyle={[styles.content, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
      <Text style={[styles.title, { color: colors.foreground }]}>{editing ? "Edit product" : "Add product"}</Text>
      <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}> 
        <TextInput value={name} onChangeText={setName} placeholder="Product name" placeholderTextColor={colors.mutedForeground} style={[styles.input, { color: colors.foreground, borderColor: colors.border }]} />
        <FlatList horizontal data={categories} keyExtractor={(item) => item} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} renderItem={({ item }) => <Pressable onPress={() => setCategory(item)} style={[styles.chip, { backgroundColor: category === item ? colors.primary : colors.muted }]}><Text style={[styles.chipText, { color: category === item ? colors.primaryForeground : colors.foreground }]}>{item}</Text></Pressable>} />
        <View style={styles.row}><TextInput value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="Price" placeholderTextColor={colors.mutedForeground} style={[styles.input, styles.half, { color: colors.foreground, borderColor: colors.border }]} /><TextInput value={stock} onChangeText={setStock} keyboardType="numeric" placeholder="Stock" placeholderTextColor={colors.mutedForeground} style={[styles.input, styles.half, { color: colors.foreground, borderColor: colors.border }]} /></View>
        <Pressable onPress={save} style={[styles.save, { backgroundColor: colors.primary }]}><Text style={[styles.saveText, { color: colors.primaryForeground }]}>{editing ? "Update product" : "Add product"}</Text></Pressable>
      </View>
      <Text style={[styles.subtitle, { color: colors.foreground }]}>Manage catalog</Text>
      {products.isLoading ? <ActivityIndicator color={colors.primary} /> : (products.data ?? []).map((product) => <View key={product.id} style={[styles.productRow, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={{ flex: 1 }}><Text style={[styles.productName, { color: colors.foreground }]}>{product.name}</Text><Text style={[styles.productMeta, { color: colors.mutedForeground }]}>{product.category} · ₹{product.price} · {product.stock} left</Text></View><Pressable onPress={() => startEdit(product)} style={styles.smallAction}><Feather name="edit-2" size={17} color={colors.primary} /></Pressable><Pressable onPress={() => remove(product)} style={styles.smallAction}><Feather name="trash-2" size={17} color={colors.destructive} /></Pressable></View>)}
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 18, paddingBottom: 42 },
  title: { fontFamily: "Inter_700Bold", fontSize: 28, letterSpacing: -0.8 },
  subtitle: { fontFamily: "Inter_700Bold", fontSize: 20, marginVertical: 16 },
  form: { borderWidth: 1, borderRadius: 24, padding: 14, marginTop: 12, gap: 12 },
  input: { borderWidth: 1, borderRadius: 16, height: 50, paddingHorizontal: 14, fontFamily: "Inter_600SemiBold" },
  row: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  chips: { gap: 8 },
  chip: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { fontFamily: "Inter_700Bold", fontSize: 12 },
  save: { height: 52, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  saveText: { fontFamily: "Inter_700Bold" },
  productRow: { borderWidth: 1, borderRadius: 20, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 10 },
  productName: { fontFamily: "Inter_700Bold", fontSize: 15 },
  productMeta: { fontFamily: "Inter_500Medium", fontSize: 12, marginTop: 3 },
  smallAction: { width: 34, height: 34, alignItems: "center", justifyContent: "center" },
});
