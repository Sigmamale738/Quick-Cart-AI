import { Feather } from "@expo/vector-icons";
import { useGetProducts } from "@workspace/api-client-react";
import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ProductCard } from "@/components/ProductCard";
import { categories, categoryIcons, categoryTints } from "@/constants/grocery";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const products = useGetProducts();
  const featured = (products.data ?? []).slice(0, 8);

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.location, { color: colors.mutedForeground }]}>Delivering in 10 minutes</Text>
          <Text style={[styles.greeting, { color: colors.foreground }]}>Hi, {user?.name.split(" ")[0]}</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable onPress={() => router.push("/admin")} style={[styles.iconButton, { backgroundColor: colors.card, borderColor: colors.border }]}><Feather name="settings" size={18} color={colors.foreground} /></Pressable>
          <Pressable onPress={logout} style={[styles.iconButton, { backgroundColor: colors.card, borderColor: colors.border }]}><Feather name="log-out" size={18} color={colors.foreground} /></Pressable>
        </View>
      </View>

      <Pressable onPress={() => router.push("/search")} style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="search" size={18} color={colors.mutedForeground} />
        <Text style={[styles.searchText, { color: colors.mutedForeground }]}>Search milk, snacks, breakfast...</Text>
      </Pressable>

      <View style={[styles.hero, { backgroundColor: colors.primary }]}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroKicker}>AI grocery assistant</Text>
          <Text style={styles.heroTitle}>Ask once. Cart gets ready.</Text>
          <Pressable onPress={() => router.push("/ai-chat")} style={styles.heroButton}><Text style={styles.heroButtonText}>Try AI Order</Text></Pressable>
        </View>
        <Image source={require("@/assets/images/grocery-hero.png")} style={styles.heroImage} contentFit="cover" />
      </View>

      {itemCount > 0 && <Pressable onPress={() => router.push("/cart")} style={[styles.cartPill, { backgroundColor: colors.foreground }]}><Text style={styles.cartPillText}>{itemCount} items in cart</Text><Feather name="arrow-right" size={16} color="#FFFFFF" /></Pressable>}

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Shop by category</Text>
      <View style={styles.categoryGrid}>
        {categories.map((category) => <Pressable key={category} onPress={() => router.push({ pathname: "/search", params: { category } })} style={[styles.categoryCard, { backgroundColor: categoryTints[category] }]}><Feather name={categoryIcons[category] as never} size={22} color={colors.foreground} /><Text style={[styles.categoryText, { color: colors.foreground }]}>{category}</Text></Pressable>)}
      </View>

      <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.foreground }]}>Popular picks</Text><Pressable onPress={() => router.push("/search")}><Text style={[styles.link, { color: colors.primary }]}>See all</Text></Pressable></View>
      {products.isLoading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} /> : <FlatList data={featured} keyExtractor={(item) => String(item.id)} renderItem={({ item }) => <ProductCard product={item} />} horizontal showsHorizontalScrollIndicator={false} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 18, paddingTop: Platform.OS === "web" ? 74 : 18, paddingBottom: 112 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  location: { fontFamily: "Inter_700Bold", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.3 },
  greeting: { fontFamily: "Inter_700Bold", fontSize: 28, letterSpacing: -0.8 },
  headerActions: { flexDirection: "row", gap: 8 },
  iconButton: { width: 42, height: 42, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  search: { height: 52, borderRadius: 20, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, marginTop: 18 },
  searchText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  hero: { borderRadius: 28, marginTop: 18, overflow: "hidden", minHeight: 174, flexDirection: "row" },
  heroCopy: { flex: 1.05, padding: 18, justifyContent: "center" },
  heroKicker: { color: "#DFF7B8", fontFamily: "Inter_700Bold", fontSize: 12 },
  heroTitle: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 28, lineHeight: 30, marginTop: 6 },
  heroButton: { backgroundColor: "#FFFFFF", alignSelf: "flex-start", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, marginTop: 14 },
  heroButtonText: { color: "#102113", fontFamily: "Inter_700Bold" },
  heroImage: { flex: 1, minHeight: 174 },
  cartPill: { marginTop: 14, borderRadius: 18, padding: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cartPillText: { color: "#FFFFFF", fontFamily: "Inter_700Bold" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, marginBottom: 12 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 20, marginTop: 22, marginBottom: 12, letterSpacing: -0.4 },
  link: { fontFamily: "Inter_700Bold" },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  categoryCard: { width: "31.5%", minHeight: 96, borderRadius: 22, padding: 12, justifyContent: "space-between" },
  categoryText: { fontFamily: "Inter_700Bold", fontSize: 12, lineHeight: 15 },
});
