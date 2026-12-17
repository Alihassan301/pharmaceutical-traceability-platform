# PharmaTrace — Pharmaceutical Supply Chain Traceability & Cold-Chain Monitoring Platform

A Next.js 16 frontend prototype for an enterprise pharmaceutical traceability platform. It covers product serialization, aggregation, shipment custody, cold-chain monitoring, excursions, quarantine, recalls, pharmacy verification, counterfeit signals, geographic tracking, audit, analytics, notifications, users, and settings.

> **Scope:** frontend only. This repository does **not** implement a backend. It runs with a fully synthetic mock/demo dataset by default and contains a typed API-ready service layer for confirmed backend endpoints.

---

## Quick start

```bash
npm install --legacy-peer-deps
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

Demo sign-in is pre-filled. The password is not validated in demo mode; any password works. Use the demo account list on `/login` to switch roles (Manufacturer, Distributor, Pharmacy, Logistics Operator, QA Officer, Regulatory Auditor, System Admin).

Useful scripts:

```bash
npm run dev        # development server
npm run build      # production build verification
npm run start      # serve production build
npm run typecheck  # strict TypeScript check
```

`--legacy-peer-deps` is used because `react-leaflet@4` has peer metadata that does not yet list React 19; the app builds and type-checks with React 19.

---

## Configuration

Create `.env.local` from `.env.example`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_DATA_MODE` | `mock` | `mock` uses the in-memory synthetic Zustand database; `api` calls the backend through the typed service layer. |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api` | Base URL used by the API client when `NEXT_PUBLIC_DATA_MODE=api`. |

Example:

```env
NEXT_PUBLIC_DATA_MODE=mock
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api
```

The active mode is shown in the dashboard top bar. In mock mode, a visible **DEMO DATA** indicator is always displayed and workflow results are labeled as demo/local.

---

## Demo mode and safety

Mock data is entirely synthetic and lives in `src/mocks/`. Mutations update an in-memory Zustand store (`src/stores/db.ts`) and reset on reload. No token, password, or sensitive credential is stored in `localStorage`; the demo auth store keeps only a non-sensitive user profile to drive role-based UI (`src/stores/auth-store.ts`).

Role-based navigation and permission states are **UX-only** and must not be treated as authorization. A production backend must enforce identity, authorization, custody authority, recall authority, verification authenticity, temperature decisions, and audit-chain integrity.

The browser must never be the authority for:

- whether a medicine pack is genuine;
- whether a recall applies or has been acknowledged;
- whether a custody transfer is legally accepted;
- whether a temperature excursion is formally dispositioned;
- whether an audit ledger hash chain is valid.

See [docs/DEMO_MODE.md](docs/DEMO_MODE.md) for details.

---

## Module map

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Demo/auth UX screens |
| `/unauthorized`, `/not-found` | Permission and missing-route states |
| `/dashboard` | KPI overview and operational shortcuts |
| `/products`, `/products/new`, `/products/[id]` | Product master and detail |
| `/batches`, `/batches/new`, `/batches/[id]` | Batch lifecycle and serial generation |
| `/serialization`, `/serialization/[id]` | Serial number registry and pack detail |
| `/aggregation`, `/aggregation/[id]` | Case/pallet hierarchy, pack/unpack validation |
| `/shipments`, `/shipments/new`, `/shipments/[id]` | Shipment creation, status, custody transfer modal |
| `/custody` | Custody event timeline |
| `/cold-chain` | Sensor readings, chart, breach indicators |
| `/excursions`, `/excursions/[id]` | Excursion triage, investigation, QA action |
| `/quarantine` | Quarantine create/release workflow |
| `/recalls`, `/recalls/new`, `/recalls/[id]` | Recall initiation and affected-pack lookup |
| `/verification` | Pharmacy verification form/result |
| `/counterfeit` | Counterfeit/duplicate scan signals |
| `/facilities`, `/facilities/new`, `/facilities/[id]` | Facility registry |
| `/tracking` | Map-based shipment/serial tracking |
| `/audit`, `/audit/[id]` | Audit ledger visualization and demo chain check |
| `/analytics` | Operational charts and KPIs |
| `/notifications` | Notification inbox with read states |
| `/users`, `/users/[id]` | User/role management (System Admin actions in demo) |
| `/settings` | Profile and demo preference UX |

Responsive layouts cover desktop, tablet, and mobile. Shared states include loading, empty, error, success, and permission-limited views.

---

## API integration status

The service layer is in `src/lib/api/`. All endpoints are centralized in `src/lib/api/endpoints.ts`.

### Confirmed backend contracts used by the UI

| Method | Endpoint | UI consumer |
| --- | --- | --- |
| `POST` | `/api/batches` | Batch creation |
| `POST` | `/api/aggregations` | Aggregation creation |
| `POST` | `/api/shipments/{id}/transfer` | Custody transfer modal |
| `POST` | `/api/verify` | Pharmacy verification |
| `POST` | `/api/recalls` | Recall initiation |
| `GET` | `/api/recalls/{id}/affected` | Affected-pack list with pagination/filter params |

### Pending backend confirmation

Auth, products, serials, custody events, sensors/readings, excursions, quarantine, facilities, audit, notifications, users, dashboard stats, and counterfeit alerts have typed placeholder contracts in `src/lib/api/services.ts` / `endpoints.ts`. They are not invoked as authoritative flows until the backend contract is confirmed.

See [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md) for request/response notes.

---

## Architecture

```text
src/
  app/                 App Router pages (landing, auth, dashboard modules)
  components/
    common/            Button, Card, Input, Badge, Modal, PageHeader/Field/EmptyState
    layout/            AppShell, Sidebar, Topbar
    maps/              Leaflet temperature and tracking maps
    tables/            Generic DataTable (search, sort, pagination)
  constants/           Roles, navigation, app config
  lib/api/             API client, endpoint map, typed services, mode helpers
  mocks/               Synthetic seed data
  stores/              Auth (demo profile), UI state, mock DB/workflows
  types/               Canonical domain types
```

The mock DB store mirrors real workflow shapes so page code does not need to change when a confirmed backend endpoint becomes available; only the data adapter/service call needs to swap.

---

## Verification and build

The following were checked in this workspace:

```text
npx tsc --noEmit   -> passes
npm run build      -> passes
```

If you change code, re-run both commands before committing.

---

## Known limitations

- No backend, database, blockchain/crypto service, or real device integration is included.
- Mock mutations are session-local and reset on reload.
- Maps require external OpenStreetMap tile access at runtime.
- Auth is a demo UX only; production requires backend httpOnly cookie sessions.
- API mode expects the backend base URL to expose endpoints under `/api`; adjust `NEXT_PUBLIC_API_BASE_URL` to match deployment.

See [docs/COMPLETION_REPORT.md](docs/COMPLETION_REPORT.md) for the delivered scope and verification summary.
