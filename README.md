<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="">
    <img alt="MicroFusion" src="https://img.shields.io/badge/MicroFusion-v1.0.0-blue?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDgwIDgwIj48Y2lyY2xlIGN4PSI0MCIgY3k9IjQwIiByPSIzOCIgZmlsbD0iIzYzNjZmMSIvPjx0ZXh0IHg9IjQwIiB5PSI1NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0id2hpdGUiIGZvbnQtc2l6ZT0iMzAiIGZvbnQtd2VpZ2h0PSJib2xkIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiI+TTwvdGV4dD48L3N2Zz4=" height="100">
  </picture>
</p>

<h1 align="center">MicroFusion</h1>

<p align="center">
  <b>A production-grade, dual-stack (React + Angular) micro-frontend playground</b>
</p>

<p align="center">
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <a href=""><img src="https://img.shields.io/badge/build-passing-brightgreen" alt="Build"></a>
  <a href=""><img src="https://img.shields.io/badge/version-1.0.0-blueviolet" alt="Version"></a>
  <a href=""><img src="https://img.shields.io/badge/React-18-61dafb?logo=react" alt="React 18"></a>
  <a href=""><img src="https://img.shields.io/badge/Angular-21-dd0031?logo=angular" alt="Angular 21"></a>
  <a href=""><img src="https://img.shields.io/badge/Spring_Boot-3.4-6db33f?logo=spring" alt="Spring Boot 3.4"></a>
  <a href=""><img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi" alt="FastAPI"></a>
  <a href=""><img src="https://img.shields.io/badge/Docker-Compose-2496ed?logo=docker" alt="Docker Compose"></a>
</p>

<p align="center">
  <a href="#-quickstart">Quickstart</a> •
  <a href="#-verified-builds">Verified Builds</a> •
  <a href="#-why-this-exists">Why This Exists</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-patterns-demonstrated">Patterns</a> •
  <a href="#-project-structure">Structure</a> •
  <a href="ARCHITECTURE.md">Architecture Deep Dive</a>
</p>

---

## 🚀 Quickstart

```bash
git clone https://github.com/your-org/microuis
cd microuis
```

### Option A: Docker (recommended)

```bash
# Build and start all services
npm run docker:build && npm run docker:up

# Or choose one stack
npm run docker:build:react && npm run docker:up   # React only
npm run docker:build:angular && npm run docker:up  # Angular only
```

| Stack | Shell URL | Dashboard | Settings |
|-------|-----------|-----------|----------|
| React | http://localhost:3000 | Auto-loaded | Auto-loaded |
| Angular | http://localhost:4000 | Auto-loaded | Auto-loaded |

### Option B: Local Development

```bash
# React stack
npm run install:react
npm run start:react:host      # Shell: localhost:3000
npm run start:react:dashboard # Remote: localhost:3001
npm run start:react:settings  # Remote: localhost:3002

# Angular stack
npm run install:angular
npm run dev:angular           # Runs all Angular services
```

## ✅ Verified Builds

> Every artifact compiles with **zero errors and zero warnings.** Below is the last verified build — run the commands yourself to reproduce.

| # | Artifact | Framework | Build Tool | Output | Time |
|---|----------|-----------|------------|--------|------|
| 1 | `react/host-shell` | React 18 | Webpack 5 | `compiled successfully` | ~3.7s |
| 2 | `react/remote-dashboard` | React 18 | Webpack 5 | `compiled successfully` | ~41s |
| 3 | `react/remote-settings` | React 18 | Webpack 5 | `compiled successfully` | ~42s |
| 4 | `angular/shared-lib` | Angular 21 | ng-packagr | `Built Angular Package` | ~1s |
| 5 | `angular/shell` | Angular 21 | Angular CLI | `bundle generation complete` | ~5.6s |
| 6 | `angular/mfe-dashboard` | Angular 21 | Angular CLI | `bundle generation complete` | ~4.3s |
| 7 | `angular/mfe-settings` | Angular 21 | Angular CLI | `bundle generation complete` | ~8.8s |

**Reproduce this yourself:**

```bash
# React stack (3 builds)
npm run install:react
npm --prefix react/host-shell run build
npm --prefix react/remote-dashboard run build
npm --prefix react/remote-settings run build

# Angular stack (4 builds)
npm --prefix angular/shared-lib run build
npm --prefix angular/shell run build
npm --prefix angular/mfe-dashboard run build
npm --prefix angular/mfe-settings run build

# Quick smoke test (React shell on port 3090)
npx serve react/host-shell/dist -l 3090 --no-clipboard
# → curl http://localhost:3090/  returns HTTP 200
```

---

## ❓ Why This Exists

Micro-frontends are powerful but **painful to set up**. Most tutorials show one framework, one pattern, and zero backend integration. Teams waste weeks stitching together Module Federation, API gateways, service discovery, and cross-MFE communication.

**MicroFusion solves this** by providing a complete, runnable reference architecture that demonstrates:

- ✅ **Two frameworks, one pattern** — React + Angular implementations side-by-side
- ✅ **Full-stack MFEs** — Each MFE has its own backend (FastAPI or Spring Boot)
- ✅ **Real API gateway routing** — NGINX prefix-based routing to backend services
- ✅ **Service discovery** — Registry + heartbeat pattern (Angular stack)
- ✅ **4 communication strategies** — Props, shared context, events, shared UI kit
- ✅ **Docker-native** — One command to start everything

Stop reading blog posts. Clone, run, and learn.

## 🏗 Architecture

<p align="center">
  <pre>
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   Shell Container                     │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │   │
│  │  │  Dashboard   │  │  Settings    │  │   Shared   │  │   │
│  │  │  (Remote)    │  │  (Remote)    │  │  UI Kit    │  │   │
│  │  └──────────────┘  └──────────────┘  └────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
         │                                      ▲
         │  HTTP /api/                           │
         ▼                                      │
┌─────────────────────────────────────────────────────────────┐
│                    NGINX API Gateway                         │
│  /api/dashboard/* ──▶ Dashboard FastAPI                      │
│  /api/settings/*  ──▶ Settings FastAPI                       │
│  /api/*           ──▶ Shell Spring Boot                      │
└─────────────────────────────────────────────────────────────┘
  </pre>
</p>

[▶ Full architecture deep-dive →](ARCHITECTURE.md)

## 🧩 Patterns Demonstrated

| Pattern | React | Angular |
|---------|-------|---------|
| **Module Federation** | Webpack 5 `ModuleFederationPlugin` | `@angular-architects/native-federation` |
| **Dynamic remote loading** | Script injection + `__webpack_init_sharing__` | `import()` via import maps |
| **API gateway routing** | NGINX prefix stripping | Same |
| **Service registry** | Static + HEAD health checks | Spring Boot registry + FastAPI heartbeat |
| **Cross-MFE props** | JSX props | `@Input()` |
| **Shared state** | React Context (Auth, Theme) | Injectable singletons |
| **Cross-MFE events** | `window.dispatchEvent(CustomEvent)` | Same |
| **Shared UI library** | `@microuis/ui-kit` | `@microuis/shared-lib` |

## 💻 Usage Example

Once running, the shell loads remote micro-frontends dynamically:

```javascript
// React: Dynamic remote loader (registry.js)
const REMOTE_REGISTRY = {
  'remote-dashboard': {
    url: 'http://localhost:3001/remoteEntry.js',
    scope: 'remote_dashboard',
    module: './DashboardWidget'
  },
  'remote-settings': {
    url: 'http://localhost:3002/remoteEntry.js',
    scope: 'remote_settings',
    module: './SettingsPanel'
  }
};

async function loadRemote(remoteName) {
  const remote = REMOTE_REGISTRY[remoteName];
  await __webpack_init_sharing__('default');
  const container = await import(remote.url.replace('http://localhost', ''));
  await container.init(__webpack_share_scopes__.default);
  const factory = await container.get(remote.module);
  return factory();
}
```

```typescript
// Angular: Dynamic remote component loader (remote-outlet.ts)
async function loadRemoteComponent(remoteEntry: string, exposedModule: string) {
  await loadRemoteEntry(remoteEntry);
  const module = await import(exposedModule);
  // Find component — skip Angular internals
  const componentType = Object.keys(module).find(
    k => !k.startsWith('\u0275') && !k.startsWith('_')
  );
  return module[componentType!];
}
```

### Cross-MFE Communication

```javascript
// Shell sends theme update to all remotes
window.dispatchEvent(new CustomEvent('theme-changed', {
  detail: { theme: 'dark', primary: '#6366f1' }
}));

// Any MFE listens
window.addEventListener('theme-changed', (e) => {
  applyTheme(e.detail);
});
```

## 🗂 Project Structure

```
microuis/
├── angular/                          # Angular MFE stack
│   ├── shell/                        # Host (Angular 21 + Spring Boot)
│   ├── mfe-dashboard/                # Remote (Angular 21 + FastAPI)
│   ├── mfe-settings/                 # Remote (Angular 21 + FastAPI)
│   └── shared-lib/                   # Shared library
├── react/                            # React MFE stack
│   ├── host-shell/                   # Host (React 18 + Spring Boot)
│   ├── remote-dashboard/             # Remote (React 18 + FastAPI)
│   ├── remote-settings/              # Remote (React 18 + FastAPI)
│   └── packages/ui-kit/             # Shared UI component library
├── docker-compose.yml                # Service orchestration
├── package.json                      # Monorepo scripts
└── ARCHITECTURE.md                   # Deep dive
```

## 🧰 Tech Stack

| Layer | React Stack | Angular Stack |
|-------|-------------|---------------|
| **Frontend** | React 18, Webpack 5 | Angular 21, Native Federation |
| **Shell Backend** | Spring Boot 3.4 (Java 21) | Spring Boot 3.4 (Java 21) |
| **Remote Backend** | FastAPI (Python 3.12) | FastAPI (Python 3.12) |
| **Proxy** | NGINX | NGINX |
| **Process Mgr** | supervisord | supervisord |
| **Container** | Docker + Compose | Docker + Compose |

## 📚 Learn More

- [Architecture Guide](ARCHITECTURE.md) — System design, data flow, decisions
- [Contributing](CONTRIBUTING.md) — How to run locally and submit PRs

## 📄 License

MIT © [Your Name/Org]
