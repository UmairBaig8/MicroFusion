import React, { useState } from "react";
import { AuthProvider, ThemeProvider, useAuth, useTheme, Button, cssVar } from "@microuis/ui-kit";
import DashboardWidget from "./components/DashboardWidget";

function StandaloneShell() {
  const { auth, login, logout } = useAuth();
  const { mode, toggle } = useTheme();

  return (
    <div style={{ fontFamily: cssVar("--font-family"), padding: 24, background: cssVar("--color-bg"), color: cssVar("--color-text"), minHeight: "100vh" }}>
      <h1>Dashboard Remote</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {auth ? (
          <Button variant="danger" size="sm" onClick={logout}>Logout</Button>
        ) : (
          <Button size="sm" onClick={() => login("standalone", { name: "Dev", role: "admin" })}>Login</Button>
        )}
        <Button variant="ghost" size="sm" onClick={toggle}>{mode}</Button>
      </div>
      <DashboardWidget />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <StandaloneShell />
      </ThemeProvider>
    </AuthProvider>
  );
}
