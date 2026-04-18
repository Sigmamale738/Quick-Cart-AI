import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useCart } from "@/contexts/CartContext";
import { useColors } from "@/hooks/useColors";

export default function CartScreen() {
  const colors = useColors();
  const { items, totalPrice, updateQuantity, removeItem } = useCart();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.foreground }]}>Your cart</Text>
      <FlatList data={items} keyExtractor={(item) => String(item.product.id)} contentContainerStyle={styles.list} ListEmptyComponent={<View style={styles.empty}><Feather name="shopping-cart" size={32} color={colors.mutedForeground} /><Text style={[styles.emptyTitle, { color: colors.foreground }]}>Cart is empty</Text><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Add products or ask AI to build a basket.</Text></View>} renderItem={({ item }) => <View style={[styles.cartItem, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={{ flex: 1 }}><Text style={[styles.itemName, { color: colors.foreground }]}>{item.product.name}</Text><Text style={[styles.itemMeta, { color: colors.mutedForeground }]}>₹{item.product.price} each</Text></View><View style={styles.qty}><Pressable onPress={() => updateQuantity(item.product.id, item.quantity - 1)} style={[styles.qtyButton, { backgroundColor: colors.muted }]}><Feather name="minus" size={16} color={colors.foreground} /></Pressable><Text style={[styles.qtyText, { color: colors.foreground }]}>{item.quantity}</Text><Pressable onPress={() => updateQuantity(item.product.id, item.quantity + 1)} style={[styles.qtyButton, { backgroundColor: colors.primary }]}><Feather name="plus" size={16} color={colors.primaryForeground} /></Pressable></View><Pressable onPress={() => removeItem(item.product.id)}><Feather name="trash-2" size={18} color={colors.destructive} /></Pressable></View>} />
      {items.length > 0 && <View style={[styles.summary, { backgroundColor: colors.foreground }]}><View><Text style={styles.summaryLabel}>Total</Text><Text style={styles.summaryPrice}>₹{totalPrice}</Text></View><Pressable onPress={() => router.push("/checkout")} style={styles.checkout}><Text style={styles.checkoutText}>Checkout</Text><Feather name="arrow-right" size={16} color="#102113" /></Pressable></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 18, paddingTop: Platform.OS === "web" ? 74 : 18 },
  title: { fontFamily: "Inter_700Bold", fontSize: 30, letterSpacing: -0.8 },
  list: { paddingTop: 18, paddingBottom: 190, gap: 10 },
  empty: { alignItems: "center", paddingTop: 100, gap: 10 },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  emptyText: { fontFamily: "Inter_500Medium", textAlign: "center" },
  cartItem: { borderWidth: 1, borderRadius: 22, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  itemName: { fontFamily: "Inter_700Bold", fontSize: 15 },
  itemMeta: { fontFamily: "Inter_500Medium", fontSize: 12, marginTop: 3 },
  qty: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyButton: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  qtyText: { fontFamily: "Inter_700Bold", minWidth: 18, textAlign: "center" },
  summary: { position: "absolute", left: 18, right: 18, bottom: 92, borderRadius: 24, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summaryLabel: { color: "#DDE5D2", fontFamily: "Inter_600SemiBold", fontSize: 12 },
  summaryPrice: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 24 },
  checkout: { backgroundColor: "#FFFFFF", borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 8 },
  checkoutText: { color: "#102113", fontFamily: "Inter_700Bold" },
});
