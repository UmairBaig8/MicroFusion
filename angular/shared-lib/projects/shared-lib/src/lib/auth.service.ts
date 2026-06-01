import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

export interface AuthState {
  token: string;
  user: { name: string; role: string; id: string };
}

const STORAGE_KEY = "__microuis_token__";

@Injectable({ providedIn: "root" })
export class AuthService {
  private state = new BehaviorSubject<AuthState | null>(null);
  auth$ = this.state.asObservable();

  constructor() { this.restoreSession(); }

  private async restoreSession() {
    const token = sessionStorage.getItem(STORAGE_KEY);
    if (!token) return;
    try {
      const res = await fetch("/api/me", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        this.state.next({ token, user: data.user });
        window.dispatchEvent(new CustomEvent("shell:authChanged", { detail: { action: "restore", user: data.user } }));
      } else { sessionStorage.removeItem(STORAGE_KEY); }
    } catch {}
  }

  login(token: string, user: AuthState["user"]) {
    sessionStorage.setItem(STORAGE_KEY, token);
    this.state.next({ token, user });
    window.dispatchEvent(new CustomEvent("shell:authChanged", { detail: { action: "login", user } }));
  }

  logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    this.state.next(null);
    window.dispatchEvent(new CustomEvent("shell:authChanged", { detail: { action: "logout" } }));
  }

  getAuth(): AuthState | null {
    return this.state.getValue() || this.loadFromStorage();
  }

  private loadFromStorage(): AuthState | null {
    const token = sessionStorage.getItem(STORAGE_KEY);
    return token ? { token, user: { name: "loading...", role: "unknown", id: "" } } : null;
  }
}
