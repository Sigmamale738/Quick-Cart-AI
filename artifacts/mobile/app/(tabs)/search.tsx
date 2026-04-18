import { Feather } from "@expo/vector-icons";
import { useGetProducts } from "@workspace/api-client-react";
import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ProductCard } from "@/components/ProductCard";
import { categories } from "@/constants/grocery";
import { useColors } from "@/hooks/useColors";

export default function SearchScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ category?: string }>();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.category ?? "");
  const products = useGetProducts({ search: search || undefined, category: category || undefined });

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.foreground }]}>Find groceries</Text>
      <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}><Feather name="search" size={18} color={colors.mutedForeground} /><TextInput value={search} onChangeText={setSearch} placeholder="Search products" placeholderTextColor={colors.mutedForeground} style={[styles.input, { color: colors.foreground }]} /></View>
      <FlatList horizontal data={["", ...categories]} keyExtractor={(item) => item || "All"} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} renderItem={({ item }) => <Pressable onPress={() => setCategory(item)} style={[styles.chip, { backgroundColor: category === item ? colors.primary : colors.card, borderColor: colors.border }]}><Text style={[styles.chipText, { color: category === item ? colors.primaryForeground : colors.foreground }]}>{item || "All"}</Text></Pressable>} />
      {products.isLoading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : <FlatList data={products.data ?? []} keyExtractor={(item) => String(item.id)} numColumns={2} columnWrapperStyle={styles.gridRow} contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false} ListEmptyComponent={<Text style={[styles.empty, { color: colors.mutedForeground }]}>No products found.</Text>} renderItem={({ item }) => <ProductCard product={item} compact />} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 18, paddingTop: Platform.OS === "web" ? 74 : 18 },
  title: { fontFamily: "Inter_700Bold", fontSize: 30, letterSpacing: -0.8 },
  searchBox: { height: 52, borderRadius: 20, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, marginTop: 16 },
  input: { flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 15 },
  chips: { gap: 8, paddingVertical: 14 },
  chip: { height: 38, paddingHorizontal: 15, borderRadius: 18, borderWidth: 1, justifyContent: "center" },
  chipText: { fontFamily: "Inter_700Bold", fontSize: 13 },
  grid: { paddingBottom: 112 },
  gridRow: { justifyContent: "space-between" },
  empty: { textAlign: "center", marginTop: 80, fontFamily: "Inter_600SemiBold" },
});
