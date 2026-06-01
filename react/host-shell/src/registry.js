const DASHBOARD_URL = process.env.REACT_DASHBOARD_URL || "http://localhost:3001/remoteEntry.js";
const SETTINGS_URL = process.env.REACT_SETTINGS_URL || "http://localhost:3002/remoteEntry.js";

const REMOTE_REGISTRY = {
  dashboardApp: {
    name: "Dashboard",
    icon: "D",
    url: DASHBOARD_URL,
    module: "./DashboardWidget",
    requiredRole: "user",
  },
  settingsApp: {
    name: "Settings",
    icon: "S",
    url: SETTINGS_URL,
    module: "./SettingsPanel",
    requiredRole: "admin",
  },
};

const loadedRemotes = {};

export function loadRemote(remoteName) {
  const entry = REMOTE_REGISTRY[remoteName];
  if (!entry) return Promise.reject(new Error(`Unknown remote: ${remoteName}`));

  if (loadedRemotes[remoteName]) return loadedRemotes[remoteName];

  const promise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = entry.url;
    script.onerror = () => reject(new Error(`Failed to load ${entry.url}`));
    script.onload = async () => {
      try {
        const container = window[remoteName];
        if (!container) throw new Error(`No container found for ${remoteName}`);

        // Use the host's REAL webpack share scope, not a fake one.
        // __webpack_init_sharing__ ensures the scope is ready.
        // __webpack_share_scopes__.default is where React/react-dom live.
        await __webpack_init_sharing__("default");
        container.init(__webpack_share_scopes__.default);

        const factory = await container.get(entry.module);
        resolve(factory());
      } catch (e) {
        reject(e);
      }
    };
    document.head.appendChild(script);
  });

  loadedRemotes[remoteName] = promise;
  return promise;
}

export function getAvailableRemotes(userRole = "user") {
  return Object.entries(REMOTE_REGISTRY)
    .filter(([, cfg]) => {
      if (cfg.requiredRole === "admin" && userRole !== "admin") return false;
      return true;
    })
    .map(([key, cfg]) => ({ key, name: cfg.name, icon: cfg.icon, url: cfg.url }));
}

export function checkRemoteHealth(url) {
  return fetch(url, { method: "HEAD", mode: "cors" })
    .then((r) => r.ok)
    .catch(() => false);
}
