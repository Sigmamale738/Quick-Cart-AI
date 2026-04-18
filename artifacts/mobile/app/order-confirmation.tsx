import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

export default function OrderConfirmationScreen() {
  const colors = useColors();
  const { id, total } = useLocalSearchParams<{ id?: string; total?: string }>();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.icon, { backgroundColor: colors.accent }]}><Feather name="check" size={42} color={colors.primary} /></View>
      <Text style={[styles.title, { color: colors.foreground }]}>Order confirmed</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Your mock payment succeeded and the delivery is being prepared.</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}><Text style={[styles.label, { color: colors.mutedForeground }]}>Order ID</Text><Text style={[styles.value, { color: colors.foreground }]}>#{id ?? "new"}</Text><Text style={[styles.label, { color: colors.mutedForeground }]}>Total paid</Text><Text style={[styles.value, { color: colors.foreground }]}>₹{total ?? "0"}</Text></View>
      <Pressable onPress={() => router.replace("/(tabs)/orders")} style={[styles.button, { backgroundColor: colors.primary }]}><Text style={[styles.buttonText, { color: colors.primaryForeground }]}>View orders</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, paddingTop: Platform.OS === "web" ? 74 : 24 },
  icon: { width: 92, height: 92, borderRadius: 34, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: "Inter_700Bold", fontSize: 32, letterSpacing: -1, marginTop: 24 },
  subtitle: { fontFamily: "Inter_500Medium", fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 8 },
  card: { width: "100%", borderWidth: 1, borderRadius: 24, padding: 18, marginTop: 26, gap: 6 },
  label: { fontFamily: "Inter_700Bold", textTransform: "uppercase", fontSize: 11, marginTop: 8 },
  value: { fontFamily: "Inter_700Bold", fontSize: 24 },
  button: { marginTop: 22, width: "100%", height: 56, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  buttonText: { fontFamily: "Inter_700Bold", fontSize: 16 },
});
