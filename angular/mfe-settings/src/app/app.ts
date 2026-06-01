import { Component, OnInit, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { AuthService, ThemeService, ButtonComponent } from "@microuis/shared-lib";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent],
  selector: "app-root",
  template: `<div class="card">
    <h2>Settings (Angular)</h2>
    <div class="auth-bar">@if (auth) { <span class="success">User: {{ auth.user.name }} ({{ auth.user.role }})</span> } @else { <span class="danger">Not authenticated</span> }</div>
    <label class="row">Theme: <select [(ngModel)]="sel" (ngModelChange)="themeService.set($event)"><option value="light">Light</option><option value="dark">Dark</option><option value="starwars">Star Wars</option><option value="system">System</option></select> <span class="dim">← live</span></label>
    <label class="row"><input type="checkbox" [(ngModel)]="notify" /> Notifications</label>
    @if (loading) { <p class="dim">Loading...</p> }
    @if (error) { <p class="danger">{{ error }}</p> }
    <div class="btn-row">
      <lib-button variant="primary" (onClick)="save()">Save</lib-button>
      <lib-button variant="secondary" size="sm" (onClick)="themeService.cycle()">Toggle {{ themeService.mode() === 'dark' ? 'Light' : themeService.mode() === 'starwars' ? 'Light' : 'Dark' }}</lib-button>
    </div>
    <p class="footnote">Data from FastAPI</p>
  </div>`,
  styles: [`.card{border:2px solid #0d9488;border-radius:var(--radius-lg);padding:24px;max-width:380px;background:var(--color-surface);color:var(--color-text)}.auth-bar{font-size:13px;padding:6px 10px;border-radius:var(--radius-sm);background:var(--color-surface);margin-bottom:12px;border:1px solid var(--color-border)}.success{color:var(--color-success)}.danger{color:var(--color-danger)}.dim{color:var(--color-text-dim);font-size:12px}.row{display:flex;align-items:center;gap:8px;padding:6px 0;font-size:15px}select{padding:4px 8px;border-radius:4px;font-size:14px}.btn-row{display:flex;gap:8px;margin-top:12px}.footnote{font-size:11px;color:var(--color-text-dim);margin-top:8px}`],
})
export class App implements OnInit, OnDestroy {
  sel = "light";
  notify = true;
  auth: any = null;
  loading = false;
  error: string | null = null;
  #sub: any;

  constructor(public authService: AuthService, public themeService: ThemeService) {}

  ngOnInit() {
    this.#sub = this.authService.auth$.subscribe((a: any) => this.auth = a);
    this.loadPrefs();
  }

  async loadPrefs() {
    this.loading = true;
    try {
      const res = await fetch("/api/settings/preferences");
      if (!res.ok) throw new Error(res.statusText);
      const data = await res.json();
      this.sel = data.theme || "light";
      this.notify = data.notifications ?? true;
      this.themeService.set(this.sel);
    } catch (e: any) { this.error = e.message; }
    finally { this.loading = false; }
  }

  async save() {
    this.loading = true; this.error = null;
    try {
      const res = await fetch("/api/settings/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: this.sel, notifications: this.notify }),
      });
      if (!res.ok) throw new Error(res.statusText);
      alert("Saved!");
    } catch (e: any) { this.error = e.message; }
    finally { this.loading = false; }
  }

  ngOnDestroy() { this.#sub?.unsubscribe(); }
}
