import React, { useState, useEffect } from "react";
import { useAuth, useTheme, Button, cssVar } from "@microuis/ui-kit";

export default function SettingsPanel({ onApply }) {
  const [notify, setNotify] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { auth } = useAuth();
  const { mode, set } = useTheme();

  useEffect(() => {
    fetch("/api/settings/preferences")
      .then((r) => r.ok ? r.json() : Promise.reject(r.statusText))
      .then((d) => { setNotify(d.notifications ?? true); set(d.theme || "light"); })
      .catch((e) => setError(e.message));
  }, []);

  const save = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/settings/preferences", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: mode, notifications: notify }),
      });
      if (!res.ok) throw new Error(res.statusText);
      alert("Saved!");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={styles.card}>
      <h2 style={{ color: cssVar("--color-text") }}>Settings (React)</h2>
      <div style={styles.authBar}>
        {auth ? (<span style={{ color: cssVar("--color-success") }}>User: {auth.user?.name} ({auth.user?.role})</span>) : (<span style={{ color: cssVar("--color-danger") }}>Not authenticated</span>)}
      </div>
      <label style={styles.row}>
        Theme: <select value={mode} onChange={(e) => set(e.target.value)} style={styles.select}><option value="light">Light</option><option value="dark">Dark</option><option value="starwars">Star Wars</option><option value="system">System</option></select>
        <span style={{ fontSize: 12, color: cssVar("--color-text-dim") }}>← live</span>
      </label>
      <label style={styles.row}><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Notifications</label>
      {loading && <p style={{ fontSize: 12, color: cssVar("--color-text-dim") }}>Saving...</p>}
      {error && <p style={{ color: cssVar("--color-danger"), fontSize: 12 }}>{error}</p>}
      {auth?.user?.role === "admin" && (
        <div style={styles.admin}><strong>Admin-only</strong><label style={styles.row}><input type="checkbox" defaultChecked /> Debug</label><label style={styles.row}><input type="checkbox" defaultChecked /> Logging</label></div>
      )}
      <div style={{ marginTop: 12 }}>
        <Button onClick={save}>Save</Button>
        <span style={{ marginLeft: 8 }}><Button variant="secondary" size="sm" onClick={() => set(mode === "dark" ? "light" : mode === "starwars" ? "light" : "dark")}>Toggle</Button></span>
      </div>
      <p style={{ fontSize: 11, color: cssVar("--color-text-dim"), marginTop: 8 }}>Data from FastAPI</p>
    </div>
  );
}

const styles = {
  card: { border: "2px solid #0d9488", borderRadius: cssVar("--radius-lg"), padding: cssVar("--space-lg"), maxWidth: 380, background: cssVar("--color-surface"), color: cssVar("--color-text") },
  authBar: { fontSize: 13, padding: "6px 10px", borderRadius: cssVar("--radius-sm"), background: cssVar("--color-surface"), marginBottom: 12, border: `1px solid ${cssVar("--color-border")}` },
  row: { display: "flex", alignItems: "center", gap: 8, padding: "6px 0", fontSize: 15 },
  select: { padding: "4px 8px", borderRadius: 4, fontSize: 14 },
  admin: { marginTop: 8, padding: 10, borderRadius: cssVar("--radius-md"), background: cssVar("--color-warning"), border: "1px solid #fcd34d", color: "#1e293b" },
};
