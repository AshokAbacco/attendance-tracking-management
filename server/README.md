# Attendance Tracking Gateway

Middleware that receives biometric attendance punches on **one common endpoint**
and routes them, unmodified, to the correct CRM (School / Company / Restaurant /
Hospital / ...) based on the device's `SerialNo`.

## Architecture

```
Controller  →  Service  →  Repository  →  Prisma  →  PostgreSQL
```

```
src/
  config/         Prisma client singleton
  controllers/     Thin HTTP layer (no DB queries, no business logic)
  services/        Business logic (BiometricService, ForwardService, etc.)
  repositories/    Only layer that talks to Prisma
  routes/          Express route definitions
  middleware/      Validation + centralized error handling
  utils/           AppError, asyncHandler, response helpers, logger
prisma/
  schema.prisma
```

## Data model

```
CrmType (School / Company / Restaurant / Hospital / ...)
   └── CrmEndpoint (the real CRM URL to forward to)
          └── BiometricDevice (identified by unique SerialNo)
```

No enums are used for CRM type — adding "Hotel", "Factory", "Mall" etc. later
is just a database insert, no code changes required.

## Setup

```bash
npm install
cp .env.example .env       # then edit DATABASE_URL
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

## Registering data (via the admin endpoints below)

1. Create a CRM type: `POST /api/crm-types` → `{ "name": "School" }`
2. Create a CRM endpoint: `POST /api/endpoints` →
   `{ "crmTypeId": "...", "crmName": "Fezeelah School CRM", "endpointUrl": "https://.../api/hr-biometric/punch" }`
3. Register each physical device: `POST /api/devices` →
   `{ "crmEndpointId": "...", "serialNo": "RSS202510129588", "deviceName": "Main Gate", "location": "Bengaluru" }`

Once devices are registered, reconfigure each biometric machine's software
(the "API Integration" screen) to POST to:

```
POST https://<your-gateway-domain>/api/biometric/punch
```

instead of pointing directly at its own CRM.

## Main gateway endpoint

```
POST /api/biometric/punch
Content-Type: application/json

{
  "SerialNo": "RSS202510129588",
  "DevicesId": "2",
  "EmployeeCode": "00006011",
  "PunchMode": "In",
  "PunchDateAndTime": "2026-07-21 18:13:00"
}
```

Flow:
1. Extract `SerialNo` / `serialNo` from the payload.
2. Look up the device → its CRM endpoint → its CRM type.
3. Confirm device / endpoint / CRM type are all active.
4. Forward the **exact same JSON** to the endpoint's URL via axios.
5. Return success/failure.

## Admin (CRUD) endpoints

| Resource   | Routes |
|------------|--------|
| CRM Types  | `GET/POST /api/crm-types`, `GET/PUT/DELETE /api/crm-types/:id` |
| Endpoints  | `GET/POST /api/endpoints`, `GET/PUT/DELETE /api/endpoints/:id` |
| Devices    | `GET/POST /api/devices`, `GET/PUT/DELETE /api/devices/:id` |

## Notes

- **No authentication** on the punch endpoint, per requirements — biometric
  software simply POSTs and gets a response.
- **No payload transformation** — the gateway forwards the exact same JSON body
  it received, regardless of which vendor/fields are present.
- **Logging** is console-based (Incoming Request, Device Found, Endpoint Found,
  Forward Started, Forward Success/Failed) — see `src/utils/logger.js`.
