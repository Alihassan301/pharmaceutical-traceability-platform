# Demo mode and safety boundaries

## What demo mode is

`NEXT_PUBLIC_DATA_MODE=mock` is the default. It provides a realistic, fully synthetic dataset so every module can be explored without a backend:

- products, batches, and serial numbers;
- case/pallet aggregations;
- shipments and custody events;
- sensors, readings, and temperature excursions;
- quarantine records;
- recalls and affected packs;
- facilities, users, notifications, audit events, counterfeit alerts.

Mutations are performed against an in-memory Zustand store (`src/stores/db.ts`). They are useful for UI workflow demonstration but reset on page reload.

The dashboard top bar shows a visible **DEMO DATA** badge whenever mock mode is active. Workflow success toasts explicitly say `(demo)` or “demo local record”.

## Demo login

The login page is pre-filled with `admin@pharmatrace.com` / `demo1234`. Password is not verified; selecting a demo account from the list changes the role context. The demo account list is generated from `src/mocks/data-core.ts`.

Production authentication must use a backend httpOnly session cookie. The demo auth store persists only a non-sensitive profile (`pharmatrace-session`) to drive role-based UI. It does not store a token, password, or secret.

## Role-gated UI

Navigation and action visibility are filtered by role for UX demonstration. This is **not authorization**. A user can still navigate directly to a URL, so every decision with regulatory or safety impact must be enforced by the backend.

## Never authoritative in the browser

The frontend must not make authoritative decisions about:

| Area | Demo behavior | Production authority |
| --- | --- | --- |
| Pack authenticity | Local match against synthetic serials | `POST /api/verify` backend verification service |
| Recall applicability | Local active recall filter | Recall service + acknowledgment ledger |
| Custody transfer | Creates a **pending** demo event | Signed/authorized backend custody workflow |
| Cold-chain excursion | Local breach visualization | Validated sensor/service evaluation with time-weighted rules |
| Quarantine/release | Local status change | QA-authorized backend workflow with audit trail |
| Audit hash chain | `chainVerificationStatus` shown from mock records | Backend chain verification over signed events |

## API mode

Set `NEXT_PUBLIC_DATA_MODE=api` and `NEXT_PUBLIC_API_BASE_URL` to your backend base URL. Confirmed endpoints are wired in `src/lib/api/services.ts`. Endpoints marked pending in `docs/API_CONTRACTS.md` remain placeholders until the backend contract is confirmed.

Even in API mode, the UI is a presentation layer. Returned verification/recall/custody/temperature statuses are displayed, not recomputed as authoritative facts in the browser.

## Maps

Geographic tracking and temperature maps use Leaflet with OpenStreetMap tiles. Tile loading requires network access; markers and demo coordinates are synthetic.
