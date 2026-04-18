import { Feather } from "@expo/vector-icons";
import { useGetOrders } from "@workspace/api-client-react";
import React from "react";
import { ActivityIndicator, FlatList, Platform, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

export default function OrdersScreen() {
  const colors = useColors();
  const orders = useGetOrders();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.foreground }]}>Order history</Text>
      {orders.isLoading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : <FlatList data={orders.data ?? []} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.list} ListEmptyComponent={<View style={styles.empty}><Feather name="package" size={32} color={colors.mutedForeground} /><Text style={[styles.emptyTitle, { color: colors.foreground }]}>No orders yet</Text><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Your confirmed orders will appear here.</Text></View>} renderItem={({ item }) => <View style={[styles.order, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={styles.orderHeader}><Text style={[styles.orderId, { color: colors.foreground }]}>Order #{item.id}</Text><Text style={[styles.status, { color: colors.primary }]}>{item.status}</Text></View><Text style={[styles.meta, { color: colors.mutedForeground }]}>{new Date(item.createdAt).toLocaleString()}</Text><Text style={[styles.meta, { color: colors.mutedForeground }]}>{item.address}</Text><View style={styles.items}>{item.items.map((line) => <Text key={line.product.id} style={[styles.line, { color: colors.foreground }]}>{line.quantity} × {line.product.name}</Text>)}</View><Text style={[styles.total, { color: colors.foreground }]}>₹{item.totalPrice}</Text></View>} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 18, paddingTop: Platform.OS === "web" ? 74 : 18 },
  title: { fontFamily: "Inter_700Bold", fontSize: 30, letterSpacing: -0.8 },
  list: { paddingTop: 18, paddingBottom: 112, gap: 12 },
  empty: { alignItems: "center", paddingTop: 110, gap: 10 },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 20 },
  emptyText: { fontFamily: "Inter_500Medium", textAlign: "center" },
  order: { borderWidth: 1, borderRadius: 24, padding: 16 },
  orderHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  orderId: { fontFamily: "Inter_700Bold", fontSize: 18 },
  status: { fontFamily: "Inter_700Bold", textTransform: "capitalize" },
  meta: { fontFamily: "Inter_500Medium", marginTop: 5, fontSize: 12 },
  items: { marginTop: 12, gap: 4 },
  line: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  total: { fontFamily: "Inter_700Bold", fontSize: 22, marginTop: 12 },
});
