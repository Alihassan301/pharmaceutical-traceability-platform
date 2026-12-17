# API contract map

Base URL: `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:4000/api`).
All calls use `credentials: "include"` so a production backend can set/read an httpOnly session cookie. No token is read from or written to `localStorage`.

The frontend has two data modes:

- `mock` (default): no network calls; pages read and mutate `src/stores/db.ts`.
- `api`: pages/hooks call typed services in `src/lib/api/services.ts`.

## Confirmed endpoints

These were specified in the capstone requirements and are implemented as typed contracts:

### `POST /api/batches`
Creates a batch. Service: `batchApi.create(payload: Partial<Batch>)`.

### `POST /api/aggregations`
Creates a case or pallet aggregation. Service: `aggregationApi.create(payload)`.

### `POST /api/shipments/{id}/transfer`
Records a custody transfer. Service: `shipmentApi.transfer(id, payload)`. The UI sends:

```ts
{
  toOrgId: string;
  toOrgName: string;
  toFacilityId: string;
  toFacilityName: string;
  fromOrgId?: string;
  fromOrgName?: string;
  fromFacilityId?: string;
  fromFacilityName?: string;
  notes?: string;
  actor: string;
  actorRole: Role;
}
```

Demo mode creates a **pending** custody event. A real backend must authorize and finalize the transfer.

### `POST /api/verify`
Verifies a pack before dispensing. Service: `verificationApi.verify(payload)`. The UI sends:

```ts
{
  serialNumber: string; // normalized from serialId in the UI
  serialId?: string;
  batchNumber?: string;
  productId?: string;
  location?: string;
  notes?: string;
}
```

Expected result shape is `VerificationResult` from `src/types`. In demo mode the result is computed from synthetic local records and is labeled **Local demo data**. Never dispense based on an unconfirmed result.

### `POST /api/recalls`
Initiates a recall. Service: `recallApi.create(payload)`.

### `GET /api/recalls/{id}/affected`
Returns affected packs. Service: `recallApi.affected(id, params)`.

Supported UI query params:

```ts
{ page?: number; pageSize?: number; limit?: number; q?: string; acknowledgmentStatus?: string }
```

Expected response: `PaginatedResponse<RecallAffectedPack>`.

## Pending backend confirmation

The endpoint map includes typed placeholders for the following. They are not authoritative flows and should only be enabled after the backend contract is agreed:

- Auth: `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/forgot-password`, `/auth/reset-password`
- Products: `/products`, `/products/{id}`
- Serials: `/serials`, `/serials/{id}`, `/serials/generate`
- Custody events: `/custody-events`
- Sensors/readings: `/sensors`, `/sensors/{id}`, `/sensors/{id}/readings`
- Excursions: `/excursions`, `/excursions/{id}`
- Quarantine: `/quarantine`, `/quarantine/{id}`
- Facilities: `/facilities`, `/facilities/{id}`
- Audit: `/audit-events`, `/audit-events/{id}`, `/audit-events/verify-chain`
- Notifications: `/notifications`, `/notifications/{id}/read`
- Users: `/users`, `/users/{id}`
- Dashboard: `/dashboard/stats`
- Counterfeit: `/counterfeit-alerts`

## Conventions

- JSON request/response bodies.
- `credentials: "include"` for session cookies.
- API errors are normalized into `ApiError` (`message`, `code`, `status`, `details`).
- The UI treats API responses as data to display, except for the confirmed create/verify flows where the API is the authority.
