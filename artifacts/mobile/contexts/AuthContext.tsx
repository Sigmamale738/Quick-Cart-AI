import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAuthTokenGetter, setBaseUrl, type AuthResponse, type User } from "@workspace/api-client-react";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const TOKEN_KEY = "ai-grocery-token";
const USER_KEY = "ai-grocery-user";

if (process.env.EXPO_PUBLIC_DOMAIN) {
  setBaseUrl(`https://${process.env.EXPO_PUBLIC_DOMAIN}`);
}

setAuthTokenGetter(() => AsyncStorage.getItem(TOKEN_KEY));

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  saveSession: (auth: AuthResponse) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const [storedToken, storedUser] = await Promise.all([
        AsyncStorage.getItem(TOKEN_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser) as User);
      }
      setLoading(false);
    }
    restoreSession();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    loading,
    async saveSession(auth) {
      await AsyncStorage.multiSet([
        [TOKEN_KEY, auth.token],
        [USER_KEY, JSON.stringify(auth.user)],
      ]);
      setToken(auth.token);
      setUser(auth.user);
    },
    async logout() {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
      setToken(null);
      setUser(null);
    },
  }), [user, token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
