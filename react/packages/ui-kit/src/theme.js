const light = {
  "--color-primary": "#4f46e5",
  "--color-primary-hover": "#4338ca",
  "--color-success": "#059669",
  "--color-danger": "#dc2626",
  "--color-warning": "#d97706",
  "--color-bg": "#f8fafc",
  "--color-surface": "#ffffff",
  "--color-text": "#1e293b",
  "--color-text-dim": "#64748b",
  "--color-border": "#e2e8f0",
  "--radius-sm": "6px",
  "--radius-md": "8px",
  "--radius-lg": "12px",
  "--space-xs": "4px",
  "--space-sm": "8px",
  "--space-md": "16px",
  "--space-lg": "24px",
  "--space-xl": "32px",
  "--font-family": '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const dark = {
  "--color-primary": "#818cf8",
  "--color-primary-hover": "#6366f1",
  "--color-success": "#34d399",
  "--color-danger": "#f87171",
  "--color-warning": "#fbbf24",
  "--color-bg": "#0f172a",
  "--color-surface": "#1e293b",
  "--color-text": "#f1f5f9",
  "--color-text-dim": "#94a3b8",
  "--color-border": "#334155",
  "--radius-sm": "6px",
  "--radius-md": "8px",
  "--radius-lg": "12px",
  "--space-xs": "4px",
  "--space-sm": "8px",
  "--space-md": "16px",
  "--space-lg": "24px",
  "--space-xl": "32px",
  "--font-family": '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const starwars = {
  "--color-primary": "#2dd4ff",
  "--color-primary-hover": "#67e8f9",
  "--color-success": "#54d400",
  "--color-danger": "#ff3333",
  "--color-warning": "#ff8c00",
  "--color-bg": "#0a0a14",
  "--color-surface": "#1a1a2e",
  "--color-text": "#ffe8a1",
  "--color-text-dim": "#9e8e5e",
  "--color-border": "#3b3b5c",
  "--radius-sm": "5px",
  "--radius-md": "6px",
  "--radius-lg": "8px",
  "--space-xs": "4px",
  "--space-sm": "8px",
  "--space-md": "16px",
  "--space-lg": "24px",
  "--space-xl": "32px",
  "--font-family": '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const THEMES = { light, dark, starwars };
const MODE_KEY = "__microuis_theme__";

export function getStoredTheme() {
  try { return localStorage.getItem(MODE_KEY) || "light"; } catch { return "light"; }
}

export function applyTheme(mode) {
  const vars = THEMES[mode] || THEMES.light;
  Object.entries(vars).forEach(([k, v]) => {
    document.documentElement.style.setProperty(k, v);
  });
  document.documentElement.setAttribute("data-theme", mode);
  localStorage.setItem(MODE_KEY, mode);
}

export function cssVar(name) {
  return `var(${name})`;
}
