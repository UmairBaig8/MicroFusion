import React, { Suspense, useState, useMemo, useCallback, useEffect } from "react";
import { useAuth, useTheme, Button, cssVar } from "@microuis/ui-kit";
import { getAvailableRemotes, loadRemote, checkRemoteHealth } from "./registry";

const StaticDashboard = React.lazy(() => import("dashboardApp/DashboardWidget"));

function lazyDynamic(remoteKey) {
  return React.lazy(() => loadRemote(remoteKey).then((mod) => ({ default: mod.default })));
}

export default function Shell() {
  const { auth, login, logout } = useAuth();
  const { mode, toggle: toggleTheme } = useTheme();
  const [activeKey, setActiveKey] = useState(null);
  const [userRole, setUserRole] = useState("user");
  const [remoteError, setRemoteError] = useState(null);
  const [healthStatus, setHealthStatus] = useState({});

  const remotes = getAvailableRemotes(userRole);
  const isStatic = activeKey === "dashboardApp";

  useEffect(() => {
    const checks = remotes.map((r) =>
      checkRemoteHealth(r.url).then((ok) => ({ [r.key]: ok }))
    );
    Promise.all(checks).then((results) => {
      setHealthStatus(Object.assign({}, ...results));
    });
  }, [userRole]);

  const DynamicComponent = useMemo(() => {
    if (!activeKey || isStatic) return null;
    return lazyDynamic(activeKey);
  }, [activeKey, isStatic]);

  const handleNav = useCallback((key) => {
    setActiveKey(key);
    setRemoteError(null);
    window.dispatchEvent(
      new CustomEvent("shell:action", { detail: { type: "navigate", target: key } })
    );
  }, []);

  const handleLogin = async () => {
    try {
      const username = process.env.AUTH_USERNAME || "alice";
      const password = process.env.AUTH_PASSWORD || "pass";
      const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      if (!res.ok) throw new Error("Login failed");
      const data = await res.json();
      login(data.token, data.user);
    } catch (e) { console.error("Login error:", e); }
  };

  return (
    <div style={styles.layout}>
      {/*** S I D E B A R ***/}
      <nav style={styles.sidebar}>
        <h2 style={styles.logo}>MicroUIs</h2>

        <div style={{ fontSize: 11, color: "#a5b4fc", marginBottom: 4 }}>
          Theme: {mode === "starwars" ? "Star Wars" : mode}
        </div>

        <div style={styles.authBox}>
          {auth ? (
            <>
              <div style={{ fontSize: 13, marginBottom: 4 }}>
                {auth.user?.name}
                <span style={styles.roleBadge}>{auth.user?.role}</span>
              </div>
              <Button variant="danger" size="sm" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <Button variant="primary" size="sm" onClick={handleLogin}>
              Login (admin)
            </Button>
          )}
        </div>

        <div style={{ marginTop: 8 }}>
          <Button variant="ghost" size="sm" onClick={toggleTheme}>
            {mode === "light" ? "Dark" : mode === "dark" ? "Star Wars" : "Light"}
          </Button>
        </div>

        <label style={styles.roleToggle}>
          Visible role:{" "}
          <select value={userRole} onChange={(e) => { setUserRole(e.target.value); setActiveKey(null); }} style={styles.roleSelect}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        <hr style={styles.divider} />

        {remotes.map((r) => {
          const online = healthStatus[r.key] !== false;
          return (
            <button key={r.key} disabled={!online}
              style={{ ...styles.navBtn, ...(activeKey === r.key ? styles.navBtnActive : {}), ...(online ? {} : { opacity: 0.5, cursor: "not-allowed" }) }}
              onClick={() => online && handleNav(r.key)}
            >
              <span style={styles.icon}>{r.icon}</span> {r.name}
              <span style={{ fontSize: 10, color: online ? "#a5b4fc" : "#fca5a5", marginLeft: "auto" }}>
                {online ? (r.key === "dashboardApp" ? "static" : "dynamic") : "offline"}
              </span>
            </button>
          );
        })}

        <button style={styles.navBtn} onClick={() => handleNav(null)}>Home</button>
      </nav>

      {/*** M A I N ***/}
      <main style={styles.main}>
        {!activeKey && (
          <div style={styles.welcome}>
            <h1>Welcome to MicroUIs Shell</h1>
            <p>Module Federation demo with shared <strong>@microuis/ui-kit</strong></p>
            <h3 style={{ marginTop: 20 }}>Cross-app communication:</h3>
            <table style={styles.table}>
              <thead><tr><th>#</th><th>Pattern</th><th>Mechanism</th></tr></thead>
              <tbody>
                <tr><td>1</td><td>Props</td><td><code>extraData</code> passed at render</td></tr>
                <tr><td>2</td><td>React Context</td><td><code>AuthProvider</code> + <code>ThemeProvider</code> via shared ui-kit</td></tr>
                <tr><td>3</td><td>CustomEvent</td><td><code>window.dispatchEvent</code> / <code>addEventListener</code></td></tr>
                <tr><td>4</td><td>Shared UI kit</td><td><code>@microuis/ui-kit</code> singleton — Button, theme, auth</td></tr>
              </tbody>
            </table>
            <p style={{ marginTop: 12, color: cssVar("--color-text-dim") }}>
              Toggle dark mode in the sidebar or Settings → every remote sees it live.
            </p>
          </div>
        )}

        {isStatic && (
          <Suspense fallback={<Loader text="Loading Dashboard..." />}>
            <ErrorCatch onError={setRemoteError}>
              <StaticDashboard extraData={{ feature: "dashboard" }} />
            </ErrorCatch>
          </Suspense>
        )}

        {activeKey && !isStatic && DynamicComponent && (
          <Suspense fallback={<Loader text={`Loading remote ${activeKey}...`} />}>
            <ErrorCatch onError={setRemoteError}>
              <DynamicComponent />
            </ErrorCatch>
          </Suspense>
        )}

        {remoteError && (
          <div style={{ marginTop: 16, padding: 16, borderRadius: cssVar("--radius-md"), background: "#fef2f2", color: "#991b1b", border: "1px solid #fca5a5" }}>
            Failed to load remote: {remoteError}<br /><small>Make sure the remote dev server is running.</small>
          </div>
        )}
      </main>
    </div>
  );
}

function Loader({ text }) {
  return <div style={{ padding: 40, textAlign: "center", color: "#888" }}><div style={styles.spinner} /><p style={{ marginTop: 12 }}>{text}</p></div>;
}

class ErrorCatch extends React.Component {
  constructor(p) { super(p); this.state = { err: false }; }
  static getDerivedStateFromError() { return { err: true }; }
  componentDidCatch(e) { this.props.onError?.(e.message); }
  render() { return this.state.err ? null : this.props.children; }
}

const styles = {
  layout: { display: "flex", minHeight: "100vh", fontFamily: cssVar("--font-family"), background: cssVar("--color-bg"), color: cssVar("--color-text") },
  sidebar: { width: 260, background: "#1e1b4b", color: "#e0e7ff", padding: 24, display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 },
  logo: { fontSize: 22, fontWeight: 700, color: "#fff" },
  authBox: { background: "#312e81", borderRadius: cssVar("--radius-md"), padding: 10, marginTop: 8 },
  roleBadge: { background: "#4f46e5", padding: "1px 6px", borderRadius: 4, fontSize: 11, marginLeft: 6 },
  roleToggle: { fontSize: 13, display: "flex", alignItems: "center", gap: 6, marginTop: 8 },
  roleSelect: { padding: "2px 6px", borderRadius: 4, fontSize: 13 },
  divider: { border: "none", borderTop: "1px solid #3730a3", margin: "12px 0" },
  navBtn: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: cssVar("--radius-md"), border: "none", background: "transparent", color: "#c7d2fe", fontSize: 15, cursor: "pointer", textAlign: "left", width: "100%" },
  navBtnActive: { background: "#3730a3", color: "#fff", fontWeight: 600 },
  icon: { width: 32, height: 32, borderRadius: 8, background: "#4f46e5", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, flexShrink: 0 },
  main: { flex: 1, padding: cssVar("--space-xl"), background: cssVar("--color-bg"), overflow: "auto" },
  welcome: { maxWidth: 600 },
  table: { width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 14 },
  spinner: { width: 32, height: 32, border: "3px solid #e0e7ff", borderTopColor: "#4f46e5", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" },
};
