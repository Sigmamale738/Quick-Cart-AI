import { Feather } from "@expo/vector-icons";
import type { Product } from "@workspace/api-client-react";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useCart } from "@/contexts/CartContext";
import { useColors } from "@/hooks/useColors";

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const colors = useColors();
  const { addItem } = useCart();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, compact && styles.compactCard]}>
      <Image source={{ uri: product.imageUrl }} style={styles.image} contentFit="cover" transition={180} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>{product.name}</Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{product.category}</Text>
        <View style={styles.row}>
          <Text style={[styles.price, { color: colors.foreground }]}>₹{product.price}</Text>
          <Text style={[styles.rating, { color: colors.primary }]}>★ {product.rating}</Text>
        </View>
      </View>
      <Pressable
        testID={`add-product-${product.id}`}
        onPress={() => {
          Haptics.selectionAsync();
          addItem(product);
        }}
        style={({ pressed }) => [styles.addButton, { backgroundColor: colors.primary, opacity: pressed ? 0.75 : 1 }]}
      >
        <Feather name="plus" size={18} color={colors.primaryForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 164,
    borderWidth: 1,
    borderRadius: 22,
    padding: 10,
    marginRight: 12,
    position: "relative",
  },
  compactCard: {
    width: "48%",
    marginRight: 0,
    marginBottom: 12,
  },
  image: {
    width: "100%",
    height: 104,
    borderRadius: 16,
    backgroundColor: "#EDF3E8",
  },
  info: {
    paddingTop: 10,
    gap: 4,
  },
  name: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    lineHeight: 18,
  },
  meta: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  price: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  rating: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
  addButton: {
    position: "absolute",
    right: 10,
    top: 92,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
});
