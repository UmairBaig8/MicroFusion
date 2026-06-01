import { Component, Input, OnInit, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { AuthService, ThemeService, ButtonComponent } from "@microuis/shared-lib";

@Component({
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  selector: "app-root",
  template: `<div class="card">
    <h2>Dashboard (Angular)</h2>
    @if (extraData) { <div class="banner">Props: {{ extraData | json }}</div> }
    <div class="section"><strong>Auth:</strong> @if (auth) { <span class="success">{{ auth.user.name }} ({{ auth.token?.slice(0,8) }}...)</span> } @else { <span class="danger">not logged in</span> }</div>
    <div class="section"><strong>Theme:</strong> <span class="primary">{{ themeService.mode() }}</span></div>
    @if (loading) { <p class="dim">Loading from API...</p> }
    @if (error) { <p class="danger">API error: {{ error }}</p> }
    @if (metrics) {
      <div class="metric"><span>Sales</span><strong>\${{ metrics.sales | number }}</strong></div>
      <div class="metric"><span>Users</span><strong>{{ metrics.users | number }}</strong></div>
      <div class="metric"><span>Conversion</span><strong>{{ metrics.conversion }}%</strong></div>
      <div class="metric"><span>Growth</span><strong>+{{ metrics.growth }}%</strong></div>
    }
    <lib-button variant="primary" (onClick)="refresh()">Refresh</lib-button>
    <p class="footnote">Data from FastAPI</p>
  </div>`,
  styles: [`.card{border:2px solid var(--color-primary);border-radius:var(--radius-lg);padding:24px;max-width:400px;background:var(--color-surface)}.banner{background:var(--color-warning);padding:6px 10px;border-radius:var(--radius-sm);font-size:12px;margin-bottom:10px;color:#1e293b}.section{font-size:13px;padding:4px 0;border-bottom:1px solid var(--color-border)}.success{color:var(--color-success)}.danger{color:var(--color-danger)}.primary{color:var(--color-primary)}.dim{color:var(--color-text-dim);font-size:12px}.metric{display:flex;justify-content:space-between;padding:4px 0;font-size:15px}.footnote{font-size:11px;color:var(--color-text-dim);margin-top:8px}`],
})
export class App implements OnInit, OnDestroy {
  @Input() extraData: Record<string, string> | null = null;
  auth: any = null;
  metrics: any = null;
  loading = false;
  error: string | null = null;
  #sub: any;

  constructor(public themeService: ThemeService, public authService: AuthService) {}

  ngOnInit() {
    this.#sub = this.authService.auth$.subscribe((a: any) => this.auth = a);
    this.fetchMetrics();
  }

  async fetchMetrics() {
    this.loading = true; this.error = null;
    try {
      const res = await fetch("/api/dashboard/metrics");
      if (!res.ok) throw new Error(res.statusText);
      this.metrics = await res.json();
    } catch (e: any) { this.error = e.message; }
    finally { this.loading = false; }
  }

  refresh() { this.fetchMetrics(); }

  ngOnDestroy() { this.#sub?.unsubscribe(); }
}
