import { Component, computed, inject, signal, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { AuthService } from "@microuis/shared-lib";
import { ThemeService, ButtonComponent } from "@microuis/shared-lib";
import { RemoteOutlet } from "./remote-outlet";

interface ServiceInfo { name: string; url: string; apiPrefix: string; uiUrl: string; online: boolean; }

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ButtonComponent, RemoteOutlet],
  selector: "app-root",
  templateUrl: "./app.html",
  styleUrls: ["./app.css"],
})
export class App implements OnInit {
  activeKey = signal<string | null>(null);
  userRole = signal("user");
  services = signal<ServiceInfo[]>([]);
  loginError: string | null = null;

  authService = inject(AuthService);
  themeService = inject(ThemeService);

  auth = this.authService.auth$;
  themeLabel = computed(() => this.themeService.mode() === "starwars" ? "Star Wars" : this.themeService.mode());
  toggleLabel = computed(() => { const m = this.themeService.mode(); return m === "light" ? "Dark" : m === "dark" ? "Star Wars" : "Light"; });

  async ngOnInit() { await this.loadRegistry(); }

  async loadRegistry() {
    try {
      const res = await fetch("/api/registry/services");
      if (res.ok) this.services.set(await res.json());
    } catch {}
  }

  navigate(key: string | null) { this.activeKey.set(key); }

  async login(username: string, password: string) {
    this.loginError = null;
    if (!username || !password) { this.loginError = "Username and password required"; return; }
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error("Login failed");
      const data = await res.json();
      this.authService.login(data.token, data.user);
    } catch (e: any) { this.loginError = e.message; }
  }

  logout() { this.authService.logout(); }
  setRole(role: string) { this.userRole.set(role); this.activeKey.set(null); }
}
