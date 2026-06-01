import React, { useState, useEffect } from "react";
import { useAuth, useTheme, Button, cssVar } from "@microuis/ui-kit";

export default function DashboardWidget({ extraData }) {
  const [count, setCount] = useState(0);
  const [shellEvent, setShellEvent] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { auth } = useAuth();
  const { mode } = useTheme();

  const fetchMetrics = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/dashboard/metrics");
      if (!res.ok) throw new Error(res.statusText);
      setMetrics(await res.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMetrics(); }, []);
  useEffect(() => {
    const handler = (e) => setShellEvent(e.detail);
    window.addEventListener("shell:action", handler);
    window.addEventListener("shell:authChanged", handler);
    return () => { window.removeEventListener("shell:action", handler); window.removeEventListener("shell:authChanged", handler); };
  }, []);

  return (
    <div style={styles.card}>
      <h2 style={{ color: cssVar("--color-text") }}>Dashboard (React)</h2>
      {extraData && (<div style={styles.banner}>Props: {JSON.stringify(extraData)}</div>)}
      <div style={styles.section}><strong>Auth:</strong> {auth ? (<span style={{ color: cssVar("--color-success") }}>{auth.user?.name} ({auth.token?.slice(0,8)}...)</span>) : (<span style={{ color: cssVar("--color-danger") }}>not logged in</span>)}</div>
      <div style={styles.section}><strong>Theme:</strong> <span style={{ color: cssVar("--color-primary") }}>{mode}</span></div>
      {loading && <p style={{ fontSize: 12, color: cssVar("--color-text-dim") }}>Loading from API...</p>}
      {error && <p style={{ color: cssVar("--color-danger"), fontSize: 12 }}>API error: {error}</p>}
      {metrics && (<>
        <div style={styles.metric}><span>Sales</span><strong>${metrics.sales?.toLocaleString()}</strong></div>
        <div style={styles.metric}><span>Users</span><strong>{metrics.users?.toLocaleString()}</strong></div>
        <div style={styles.metric}><span>Conversion</span><strong>{metrics.conversion}%</strong></div>
        <div style={styles.metric}><span>Growth</span><strong>+{metrics.growth}%</strong></div>
      </>)}
      <div style={{ marginTop: 10 }}><Button onClick={fetchMetrics}>Refresh</Button></div>
      <p style={{ fontSize: 11, color: cssVar("--color-text-dim"), marginTop: 8 }}>Data from FastAPI</p>
    </div>
  );
}

const styles = { card: { border: `2px solid ${cssVar("--color-primary")}`, borderRadius: cssVar("--radius-lg"), padding: cssVar("--space-lg"), maxWidth: 400, background: cssVar("--color-surface") }, banner: { background: cssVar("--color-warning"), padding: "6px 10px", borderRadius: cssVar("--radius-sm"), fontSize: 12, marginBottom: 10, color: "#1e293b" }, section: { fontSize: 13, padding: "4px 0", borderBottom: `1px solid ${cssVar("--color-border")}`, color: cssVar("--color-text") }, metric: { display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 15, color: cssVar("--color-text") } };
