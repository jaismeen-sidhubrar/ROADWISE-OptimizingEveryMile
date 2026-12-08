import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, clearSession, getToken, saveSession, SESSION_KEY } from "../services/api";

const AuthContext = createContext(null);

function readCachedUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getToken);
  const [user, setUser] = useState(readCachedUser);

  // Call after a successful /auth/login or /auth/signup. `data` = { token, user }.
  const login = useCallback((data) => {
    saveSession(data);
    setToken(data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUser(null);
  }, []);

  // Re-fetch the profile from the server and update the cache.
  const refreshUser = useCallback(async () => {
    const fresh = await api("/auth/me");
    localStorage.setItem(SESSION_KEY, JSON.stringify(fresh));
    setUser(fresh);
    return fresh;
  }, []);

  // Use after the profile is edited, to update the cache without another request.
  const updateUser = useCallback((nextUser) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  // Validate the saved token once when the app loads.
  useEffect(() => {
    if (getToken()) {
      refreshUser().catch(() => {});
    }
  }, [refreshUser]);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
    refreshUser,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}