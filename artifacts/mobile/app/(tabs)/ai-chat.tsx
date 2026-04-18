import { Feather } from "@expo/vector-icons";
import { useAiOrder } from "@workspace/api-client-react";
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useCart } from "@/contexts/CartContext";
import { useColors } from "@/hooks/useColors";

type ChatMessage = { id: string; role: "user" | "assistant"; text: string };
const prompts = ["buy weekly groceries under 1000 rupees", "get high protein foods", "order snacks for movie night", "buy healthy breakfast items"];

export default function AiChatScreen() {
  const colors = useColors();
  const aiOrder = useAiOrder();
  const { addItem } = useCart();
  const [input, setInput] = useState(prompts[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "welcome", role: "assistant", text: "Tell me what you need. I will pick products, add them to cart, and ask you before checkout." }]);
  const [hasSuggestion, setHasSuggestion] = useState(false);

  async function send(text = input) {
    if (!text.trim()) return;
    setInput("");
    setHasSuggestion(false);
    setMessages((current) => [{ id: Date.now().toString(), role: "user", text }, ...current]);
    try {
      const suggestion = await aiOrder.mutateAsync({ data: { message: text } });
      suggestion.products.forEach((line) => addItem(line.product, line.quantity));
      setHasSuggestion(true);
      setMessages((current) => [{ id: `${Date.now()}-ai`, role: "assistant", text: suggestion.confirmationMessage }, ...current]);
    } catch (err) {
      setMessages((current) => [{ id: `${Date.now()}-err`, role: "assistant", text: err instanceof Error ? err.message : "I could not build that cart." }, ...current]);
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.foreground }]}>AI Chat</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Natural language shopping with confirmation before payment.</Text>
      <View style={styles.prompts}>{prompts.map((prompt) => <Pressable key={prompt} onPress={() => send(prompt)} style={[styles.prompt, { backgroundColor: colors.card, borderColor: colors.border }]}><Text style={[styles.promptText, { color: colors.foreground }]}>{prompt}</Text></Pressable>)}</View>
      {hasSuggestion && <Pressable onPress={() => router.push("/checkout")} style={[styles.confirm, { backgroundColor: colors.primary }]}><Text style={[styles.confirmText, { color: colors.primaryForeground }]}>Review cart and confirm order</Text><Feather name="arrow-right" size={16} color={colors.primaryForeground} /></Pressable>}
      <FlatList inverted data={messages} keyExtractor={(item) => item.id} contentContainerStyle={styles.messages} renderItem={({ item }) => <View style={[styles.bubble, item.role === "user" ? { backgroundColor: colors.foreground, alignSelf: "flex-end" } : { backgroundColor: colors.card, alignSelf: "flex-start", borderColor: colors.border, borderWidth: 1 }]}><Text style={[styles.bubbleText, { color: item.role === "user" ? "#FFFFFF" : colors.foreground }]}>{item.text}</Text></View>} />
      <View style={[styles.inputBar, { backgroundColor: colors.card, borderColor: colors.border }]}><TextInput value={input} onChangeText={setInput} placeholder="Ask AI to shop..." placeholderTextColor={colors.mutedForeground} style={[styles.input, { color: colors.foreground }]} /><Pressable onPress={() => send()} disabled={aiOrder.isPending} style={[styles.send, { backgroundColor: colors.primary }]}>{aiOrder.isPending ? <ActivityIndicator color={colors.primaryForeground} /> : <Feather name="send" size={18} color={colors.primaryForeground} />}</Pressable></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 18, paddingTop: Platform.OS === "web" ? 74 : 18 },
  title: { fontFamily: "Inter_700Bold", fontSize: 30, letterSpacing: -0.8 },
  subtitle: { fontFamily: "Inter_500Medium", fontSize: 14, lineHeight: 20, marginTop: 5 },
  prompts: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  prompt: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9 },
  promptText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  confirm: { borderRadius: 18, marginTop: 12, padding: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  confirmText: { fontFamily: "Inter_700Bold" },
  messages: { paddingVertical: 16, paddingBottom: 100, gap: 10 },
  bubble: { maxWidth: "84%", borderRadius: 22, padding: 14, marginVertical: 5 },
  bubbleText: { fontFamily: "Inter_600SemiBold", lineHeight: 20 },
  inputBar: { position: "absolute", left: 18, right: 18, bottom: 90, borderWidth: 1, borderRadius: 24, padding: 8, flexDirection: "row", alignItems: "center", gap: 8 },
  input: { flex: 1, paddingHorizontal: 10, fontFamily: "Inter_600SemiBold" },
  send: { width: 42, height: 42, borderRadius: 18, alignItems: "center", justifyContent: "center" },
});
