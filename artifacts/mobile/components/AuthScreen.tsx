import { Feather } from "@expo/vector-icons";
import { useLogin, useSignup } from "@workspace/api-client-react";
import React, { useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

export function AuthScreen() {
  const colors = useColors();
  const { saveSession } = useAuth();
  const login = useLogin();
  const signup = useSignup();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("Aarav Sharma");
  const [email, setEmail] = useState("aarav@example.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string | null>(null);
  const busy = login.isPending || signup.isPending;

  async function submit() {
    setError(null);
    try {
      const auth = mode === "signup"
        ? await signup.mutateAsync({ data: { name, email, password } })
        : await login.mutateAsync({ data: { email, password } });
      await saveSession(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    }
  }

  return (
    <KeyboardAwareScrollViewCompat contentContainerStyle={[styles.container, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
      <View style={[styles.badge, { backgroundColor: colors.accent }]}> 
        <Feather name="zap" size={22} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>Groceries that think ahead</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Sign in to shop fresh essentials, manage orders, and let AI build your cart in seconds.</Text>
      <View style={styles.form}>
        {mode === "signup" && <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.mutedForeground} style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]} />}
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email" placeholderTextColor={colors.mutedForeground} style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]} />
        <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Password" placeholderTextColor={colors.mutedForeground} style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]} />
        {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}
        <Pressable testID="auth-submit" onPress={submit} disabled={busy} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.primary, opacity: pressed || busy ? 0.72 : 1 }]}>
          {busy ? <ActivityIndicator color={colors.primaryForeground} /> : <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>{mode === "signup" ? "Create account" : "Login"}</Text>}
        </Pressable>
        <Pressable onPress={() => setMode(mode === "login" ? "signup" : "login")} style={styles.switchButton}>
          <Text style={[styles.switchText, { color: colors.primary }]}>{mode === "login" ? "New here? Create an account" : "Already have an account? Login"}</Text>
        </Pressable>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingTop: Platform.OS === "web" ? 80 : 24,
  },
  badge: {
    width: 58,
    height: 58,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 34,
    letterSpacing: -1.2,
    lineHeight: 38,
  },
  subtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
  },
  form: {
    gap: 12,
    marginTop: 34,
  },
  input: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 54,
    fontFamily: "Inter_600SemiBold",
  },
  error: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  primaryButton: {
    height: 56,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  primaryText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  switchButton: {
    alignItems: "center",
    paddingVertical: 10,
  },
  switchText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
});
