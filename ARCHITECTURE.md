# Architecture Guide

## Overview

**MicroFusion** is a production-grade reference architecture demonstrating **micro-frontend** patterns using two parallel stacks — React (Webpack 5 Module Federation) and Angular (Native Federation). Both stacks implement identical patterns, making this an ideal learning resource for teams evaluating MFE strategies.

## High-Level Design

```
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
         │  HTTP /api/*                         │
         ▼                                      │
┌─────────────────────────────────────────────────────────────┐
│                    NGINX API Gateway                         │
│  /api/dashboard/* → Dashboard FastAPI                        │
│  /api/settings/*  → Settings FastAPI                         │
│  /api/*           → Shell Spring Boot                        │
└─────────────────────────────────────────────────────────────┘
```

## Core Patterns

### 1. Module Federation

Both stacks use dynamic module loading at runtime:

- **React**: Webpack 5 `ModuleFederationPlugin` exposes remotes as async chunks. The shell's `registry.js` dynamically injects `<script>` tags for remote entry points, then uses `__webpack_init_sharing__` to resolve shared dependencies (React, ReactDOM, UI Kit as singleton).

- **Angular**: `@angular-architects/native-federation` leverages browser-native `import()` with import maps via `es-module-shims` for polyfill. The shell's `remote-outlet.ts` dynamically resolves remote components by scanning the module's exported members.

```mermaid
sequenceDiagram
    participant Browser
    participant Shell
    participant Remote
    participant Registry
    
    Browser->>Shell: Load shell SPA
    Shell->>Registry: Request remote URLs
    Registry-->>Shell: [remote-dashboard, remote-settings]
    Shell->>Remote: dynamic import(remoteEntry.js)
    Remote-->>Shell: Exposed module
    Shell->>Shell: Mount remote component
```

### 2. API Gateway Routing

Each Docker container runs NGINX as a reverse proxy. The shell's NGINX routes:

| Path | Target | Backend |
|------|--------|---------|
| `/api/dashboard/*` | `mfe-dashboard:8000` | FastAPI (Python) |
| `/api/settings/*` | `mfe-settings:8000` | FastAPI (Python) |
| `/api/*` (other) | `localhost:8080` | Spring Boot (Java) |

The prefix stripping pattern (`/api/dashboard/metrics` → `/api/metrics` at the remote) allows each MFE to own its API paths without collision.

### 3. Service Registry & Health (Angular Only)

The Angular stack adds a **service registry** pattern:

- **Registration**: Each remote FastAPI service calls `POST /api/registry/register` on startup with its name, URL, and API prefix
- **Heartbeat**: Remotes send `POST /api/registry/heartbeat` every 10 seconds
- **Detection**: Shell marks services as offline if heartbeat >15s stale
- **Discovery**: The Angular shell component fetches `GET /api/remotes` to populate the remote registry table

The React stack uses a simpler static `REMOTE_REGISTRY` object with client-side health checks via `HEAD /api/health`.

### 4. Cross-MFE Communication

Four strategies demonstrated:

| Strategy | React | Angular |
|----------|-------|---------|
| Props / Input binding | JSX props | `@Input()` |
| Shared state | `AuthContext` + `ThemeContext` (React Context) | `AuthService` + `ThemeService` (Injectable singletons) |
| Events | `window.dispatchEvent(CustomEvent)` | Same |
| Shared UI | `@microuis/ui-kit` (singleton via webpack) | `@microuis/shared-lib` (workspace library) |

## Container Architecture

Each micro-frontend is a **self-contained Docker image** with:

```
┌──────────────────────────┐
│       Container          │
│  ┌──────┐  ┌──────────┐  │
│  │ NGINX│  │ Backend  │  │
│  │(static│  │(Spring   │  │
│  │files) │  │ Boot /   │  │
│  │       │  │ FastAPI) │  │
│  └──────┘  └──────────┘  │
│  ┌──────────────────────┐ │
│  │    supervisord       │ │
│  │  (process manager)   │ │
│  └──────────────────────┘ │
└──────────────────────────┘
```

**Shell containers**: NGINX + Spring Boot (Java 21, Maven)
**Remote containers**: NGINX + FastAPI (Python 3.12, uvicorn)

Communication between containers uses Docker Compose networking with hostnames (e.g., `angular-dashboard`, `react-settings`).

## Directory Structure

```
microuis/
├── angular/                          # Angular MFE stack
│   ├── shell/                        # Host application (Angular 21)
│   │   ├── api/                      # Spring Boot backend (Java 21)
│   │   └── src/app/                  # Angular shell components
│   ├── mfe-dashboard/                # Remote MFE (Angular 21)
│   │   └── api/                      # FastAPI backend (Python 3.12)
│   ├── mfe-settings/                 # Remote MFE (Angular 21)
│   │   └── api/                      # FastAPI backend (Python 3.12)
│   └── shared-lib/                   # Shared Angular library
├── react/                            # React MFE stack
│   ├── host-shell/                   # Host application (React 18)
│   │   ├── api/                      # Spring Boot backend (Java 21)
│   │   └── src/                      # React shell components
│   ├── remote-dashboard/             # Remote MFE (React 18)
│   │   └── api/                      # FastAPI backend (Python 3.12)
│   ├── remote-settings/              # Remote MFE (React 18)
│   │   └── api/                      # FastAPI backend (Python 3.12)
│   └── packages/ui-kit/             # Shared React component library
├── docker-compose.yml                # Orchestration
└── package.json                      # Monorepo scripts
```

## Data Flow: Request Lifecycle

1. **Browser loads shell** → NGINX serves static SPA files
2. **Shell loads remotes** → Dynamic import of remote entry points via Module Federation
3. **User interacts with remote** → Remote component is already mounted in the shell's DOM
4. **Remote calls its API** → `fetch(/api/dashboard/metrics)` → NGINX strips prefix → FastAPI handles
5. **Remote-to-remote communication** → Via shared context/events through the shell container

## Communication Mechanisms

```
MFE1 ──props/inputs──▶ Shell ◀──props/inputs── MFE2
                        │
                        ├── Shared Context/Services ──▶ MFE1, MFE2
                        ├── window.CustomEvent ──────▶ MFE1, MFE2
                        └── Shared UI Kit (singleton) ──▶ MFE1, MFE2
```

## Key Design Decisions

1. **Why dual-stack?** Most MFE content is framework-specific. This repo lets teams compare React vs Angular approaches side-by-side, and even mix them in production.

2. **Why NGINX + backend in every container?** Simulates real-world micro-frontend deployments where each team owns their full stack. NGINX provides a uniform routing layer.

3. **Why two backends per shell?** Spring Boot is the primary API server (Java ecosystem). FastAPI files exist as Python alternatives but are not used in the default Docker setup — remove if not needed.

4. **Why supervisord instead of a dedicated init system?** Simplicity. In production, use `tini` or `dumb-init` for proper PID 1 handling.

## Production Considerations

- **Replace `Access-Control-Allow-Origin: *`** with specific origins
- **Replace hardcoded credentials** (`alice`/`pass`) with env vars or a real auth provider
- **Replace hardcoded `localhost` URLs** with environment-based configuration
- **Add proper init system** (`tini`/`dumb-init`) to Docker containers
- **Add centralized error handling** — empty `catch {}` blocks make debugging impossible
- **Add end-to-end tests** for MFE loading and cross-MFE communication
- **Consider a single shared theme source** instead of duplicated CSS variables across stacks
