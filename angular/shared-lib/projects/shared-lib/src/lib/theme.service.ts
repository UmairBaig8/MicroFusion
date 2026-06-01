import { Injectable, effect, signal } from "@angular/core";

const THEMES: Record<string, Record<string, string>> = {
  light: {
    "--color-primary": "#4f46e5", "--color-primary-hover": "#4338ca", "--color-success": "#059669",
    "--color-danger": "#dc2626", "--color-warning": "#d97706", "--color-bg": "#f8fafc",
    "--color-surface": "#ffffff", "--color-text": "#1e293b", "--color-text-dim": "#64748b",
    "--color-border": "#e2e8f0", "--radius-sm": "6px", "--radius-md": "8px", "--radius-lg": "12px",
    "--font-family": '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  dark: {
    "--color-primary": "#818cf8", "--color-primary-hover": "#6366f1", "--color-success": "#34d399",
    "--color-danger": "#f87171", "--color-warning": "#fbbf24", "--color-bg": "#0f172a",
    "--color-surface": "#1e293b", "--color-text": "#f1f5f9", "--color-text-dim": "#94a3b8",
    "--color-border": "#334155", "--radius-sm": "6px", "--radius-md": "8px", "--radius-lg": "12px",
    "--font-family": '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  starwars: {
    "--color-primary": "#2dd4ff", "--color-primary-hover": "#67e8f9", "--color-success": "#54d400",
    "--color-danger": "#ff3333", "--color-warning": "#ff8c00", "--color-bg": "#0a0a14",
    "--color-surface": "#1a1a2e", "--color-text": "#ffe8a1", "--color-text-dim": "#9e8e5e",
    "--color-border": "#3b3b5c", "--radius-sm": "5px", "--radius-md": "6px", "--radius-lg": "8px",
    "--font-family": '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
};

@Injectable({ providedIn: "root" })
export class ThemeService {
  modes = ["light", "dark", "starwars"] as const;
  mode = signal<string>("light");

  constructor() {
    effect(() => this.applyCSS(this.mode()));
    this.loadFromBackend();
    window.addEventListener("theme:changed", (e: any) => {
      if (e.detail?.mode && e.detail.mode !== this.mode()) this.mode.set(e.detail.mode);
    });
  }

  async loadFromBackend() {
    try {
      const res = await fetch("/api/theme");
      if (res.ok) {
        const data = await res.json();
        this.mode.set(data.mode || "light");
      }
    } catch {}
  }

  async set(next: string) {
    if (next === "system") {
      const prefers = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      next = prefers;
    }
    this.mode.set(next);
    this.saveToBackend(next);
  }

  cycle() {
    const idx = this.modes.indexOf(this.mode() as typeof this.modes[number]);
    this.set(this.modes[(idx + 1) % this.modes.length]);
  }

  private async saveToBackend(m: string) {
    try {
      await fetch("/api/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: m }),
      });
    } catch {}
  }

  private applyCSS(m: string) {
    const vars = THEMES[m] || THEMES["light"];
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
    document.documentElement.setAttribute("data-theme", m);
    localStorage.setItem("__microuis_theme__", m);
    window.dispatchEvent(new CustomEvent("theme:changed", { detail: { mode: m } }));
  }
}
