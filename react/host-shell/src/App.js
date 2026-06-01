import React from "react";
import { AuthProvider, ThemeProvider } from "@microuis/ui-kit";
import Shell from "./Shell";

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Shell />
      </ThemeProvider>
    </AuthProvider>
  );
}
