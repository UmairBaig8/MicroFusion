import React, { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(null);

  const login = useCallback((token, user) => {
    const next = { token, user };
    setAuth(next);
    window.dispatchEvent(new CustomEvent("shell:authChanged", { detail: { action: "login", user } }));
  }, []);

  const logout = useCallback(() => {
    setAuth(null);
    window.dispatchEvent(new CustomEvent("shell:authChanged", { detail: { action: "logout" } }));
  }, []);

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
