# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NetSentry is a VPN management and monitoring dashboard built as a [Base44](https://base44.com) application. It is a React SPA that manages VPN servers, clients, and Docker containers through the Base44 backend platform.

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start Vite dev server
npm run build        # Production build (output: ./dist)
npm run lint         # ESLint (quiet mode)
npm run lint:fix     # Auto-fix ESLint issues
npm run typecheck    # Type-check with tsc (JS with checkJs)
npm run preview      # Preview production build locally
```

There is no test suite — no testing libraries or test files exist in this project.

## Environment Setup

Create `.env.local` with:

```
VITE_BASE44_APP_ID=your_app_id
VITE_BASE44_APP_BASE_URL=your_backend_url
```

These values are read via `src/lib/app-params.js`, which also accepts them as URL query params (`?app_id=...&access_token=...`) and persists them to `localStorage` under `base44_*` keys.

## Architecture

### Data Flow

```
Browser
  └─ AuthProvider (checks /api/apps/public → then base44.auth.me())
  └─ QueryClientProvider (TanStack React Query, no window-focus refetch)
  └─ React Router v6
       ├─ Public routes: /login, /register, /forgot-password, /reset-password
       └─ ProtectedRoute → AppLayout (Sidebar + MobileNav)
            └─ Pages: /, /servers, /clients, /activity, /settings, /docker
                  └─ base44 SDK entity calls (CRUD via @base44/sdk)
```

### Authentication Flow

`AuthContext` (`src/lib/AuthContext.jsx`) orchestrates a two-step startup:
1. Fetch app public settings from `/api/apps/public` — determines if auth is required or user is unregistered (403 with `extra_data.reason`).
2. If a token exists in `appParams`, call `base44.auth.me()` to hydrate the user.

Login/logout delegate entirely to the Base44 SDK (`base44.auth.redirectToLogin()`, `base44.auth.logout()`).

### Backend / Data Layer

All data operations go through the Base44 SDK (`src/api/base44Client.js`). Entity schemas are defined in `base44/entities/*.jsonc` (not TypeScript types — these are platform-level definitions). The four entities are:

- **VpnServer** — server config (host, port, protocol: WireGuard/OpenVPN/IKEv2, status, subnet, keys)
- **VpnClient** — client config (linked to a server via `server_id`, IP assignment, keys, usage stats)
- **DockerContainer** — container metadata linked to a server (image, ports, volumes, CPU/memory usage)
- **User** — managed by Base44 auth; minimal local definition

### Path Aliases

`@/` maps to `src/` (configured in both `jsconfig.json` and `vite.config.js`).

### UI Stack

- **shadcn/ui** (new-york style) with Radix UI primitives — components live in `src/components/ui/` and should not be edited directly; regenerate via shadcn CLI if needed.
- **Tailwind CSS** with custom HSL CSS variables for theming (defined in `src/index.css`). The app defaults to dark mode.
- **Lucide React** for icons throughout.
- **Recharts** for traffic charts on the Dashboard.
- **React Hook Form + Zod** for all form validation.

### ESLint Scope

ESLint only targets `src/components/**` and `src/pages/**`, explicitly ignoring `src/lib/**` and `src/components/ui/**`. Key enforced rules: no unused imports (`unused-imports/no-unused-imports` is an error), React hooks rules, no prop-types.

## Key Conventions

- Pages fetch and mutate data directly via the Base44 SDK entity API — there is no separate API layer or custom hooks abstracting entity calls.
- `src/lib/` is excluded from both ESLint and TypeScript path checking (`jsconfig.json` excludes `src/lib` and `src/components/ui`).
- Classname composition uses `cn()` from `src/lib/utils.js` (wraps `clsx` + `tailwind-merge`).
- Any change pushed to the repo is reflected in the Base44 Builder. Publishing to production is done from the Base44 web UI, not via CLI or CI.
