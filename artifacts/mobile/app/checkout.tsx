import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { getGetOrdersQueryKey, useCreateOrder } from "@workspace/api-client-react";
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useCart } from "@/contexts/CartContext";
import { useColors } from "@/hooks/useColors";

export default function CheckoutScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const createOrder = useCreateOrder();
  const { items, totalPrice, clearCart } = useCart();
  const [address, setAddress] = useState("12 MG Road, Bengaluru, Karnataka");
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setError(null);
    if (!items.length) { setError("Cart is empty."); return; }
    try {
      const order = await createOrder.mutateAsync({ data: { address, paymentMethod: "mock_card", items: items.map((item) => ({ productId: item.product.id, quantity: item.quantity })) } });
      clearCart();
      await queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() });
      router.replace({ pathname: "/order-confirmation", params: { id: String(order.id), total: String(order.totalPrice) } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    }
  }

  return (
    <KeyboardAwareScrollViewCompat contentContainerStyle={[styles.content, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
      <Text style={[styles.title, { color: colors.foreground }]}>Delivery address</Text>
      <TextInput multiline value={address} onChangeText={setAddress} placeholder="Enter delivery address" placeholderTextColor={colors.mutedForeground} style={[styles.address, { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border }]} />
      <View style={[styles.payment, { backgroundColor: colors.card, borderColor: colors.border }]}><Feather name="credit-card" size={22} color={colors.primary} /><View style={{ flex: 1 }}><Text style={[styles.paymentTitle, { color: colors.foreground }]}>Mock payment gateway</Text><Text style={[styles.paymentText, { color: colors.mutedForeground }]}>No real charge. This confirms your demo order.</Text></View></View>
      <View style={[styles.summary, { backgroundColor: colors.card, borderColor: colors.border }]}>{items.map((item) => <View key={item.product.id} style={styles.line}><Text style={[styles.lineText, { color: colors.foreground }]}>{item.quantity} × {item.product.name}</Text><Text style={[styles.lineText, { color: colors.foreground }]}>₹{item.product.price * item.quantity}</Text></View>)}<View style={[styles.totalLine, { borderTopColor: colors.border }]}><Text style={[styles.totalLabel, { color: colors.foreground }]}>Total</Text><Text style={[styles.total, { color: colors.foreground }]}>₹{totalPrice}</Text></View></View>
      {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}
      <Pressable onPress={pay} disabled={createOrder.isPending} style={({ pressed }) => [styles.pay, { backgroundColor: colors.primary, opacity: pressed || createOrder.isPending ? 0.7 : 1 }]}>{createOrder.isPending ? <ActivityIndicator color={colors.primaryForeground} /> : <><Text style={[styles.payText, { color: colors.primaryForeground }]}>Pay and place order</Text><Feather name="check" size={18} color={colors.primaryForeground} /></>}</Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 18, paddingTop: Platform.OS === "web" ? 74 : 18, gap: 16 },
  title: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.6 },
  address: { minHeight: 104, borderRadius: 22, borderWidth: 1, padding: 16, fontFamily: "Inter_600SemiBold", textAlignVertical: "top" },
  payment: { borderWidth: 1, borderRadius: 22, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  paymentTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  paymentText: { fontFamily: "Inter_500Medium", marginTop: 3 },
  summary: { borderWidth: 1, borderRadius: 22, padding: 16, gap: 10 },
  line: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  lineText: { fontFamily: "Inter_600SemiBold", flexShrink: 1 },
  totalLine: { borderTopWidth: 1, marginTop: 8, paddingTop: 12, flexDirection: "row", justifyContent: "space-between" },
  totalLabel: { fontFamily: "Inter_700Bold", fontSize: 16 },
  total: { fontFamily: "Inter_700Bold", fontSize: 22 },
  error: { fontFamily: "Inter_600SemiBold" },
  pay: { height: 56, borderRadius: 20, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  payText: { fontFamily: "Inter_700Bold", fontSize: 16 },
});
