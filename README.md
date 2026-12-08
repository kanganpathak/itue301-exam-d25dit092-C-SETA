# SwiftParcel — Courier Booking & Tracking System (ITUE301 Set A)

- **Student Roll No:** `D25DIT092`
- **Batch:** `C`
- **Set:** `Set A`
- **GitHub Repository:** https://github.com/kanganpathak/itue301-exam-d25dit092-C-SETA.git

---

## Architecture & Project Structure

```text
.
├── .gitignore
├── README.md
├── backend/
│   ├── .env                  # Local environment config (gitignored)
│   ├── .env.example          # Sample environment template
│   ├── .gitignore
│   ├── events/
│   │   └── parcelEvents.js   # Shared ParcelEventEmitter singleton
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js       # collection: customers
│   │   ├── Hub.js            # collection: hubs
│   │   └── Parcel.js         # collection: parcels
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/
│   │   └── cache.js          # node-cache instance (TTL 60s)
│   ├── package.json
│   ├── seed.js               # Idempotent hub & user seed script
│   └── server.js             # Express entry point
└── frontend/
    ├── .env                  # VITE_API_URL=http://localhost:5000 (gitignored)
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── AgentPanel.jsx    # Code-split via React.lazy + Suspense
            ├── BookParcelPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## Setup & Run Instructions

### 1. MongoDB Setup & Seeding

Ensure MongoDB is running locally at `mongodb://localhost:27017/swiftparcel`.

```bash
cd backend
npm install
node seed.js
```

Seeded accounts (password: `Pass@123`):
- **Customer:** `customer@swiftparcel.test` (role: `customer`)
- **Agent:** `agent@swiftparcel.test` (role: `agent`)

Seeded hubs:
- **Anand Hub** (`388001`, operational: `true`)
- **Vadodara Hub** (`390001`, operational: `true`)
- **Nadiad Hub** (`387001`, operational: `false`)

### 2. Backend (`/backend`)

Configure `backend/.env` (see `backend/.env.example`):

```env
MONGO_URI=mongodb://localhost:27017/swiftparcel
JWT_SECRET=swiftparcel_exam_secret_2026
PORT=5000
```

Start the server:

```bash
cd backend
node server.js
# or
npm start
```

### 3. Frontend (`/frontend`)

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Run in development or build for production:

```bash
cd frontend
npm install
npm run dev
# Production bundle
npm run build
```

---

## Richardson Maturity Model (RMM) Assessment

**Level:** **Level 2 — HTTP Verbs + Resource URIs + Meaningful Status Codes**

**Justification:**
SwiftParcel exposes noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) paired with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not implement Level 3 HATEOAS hypermedia `_links` in every JSON payload.

---

## Task 2: Frontend Production Bundle Sizes (`npm run build`)

| Chunk / Asset | File | Raw Size (kB) | Gzip Size (kB) | Purpose |
| --- | --- | --- | --- | --- |
| Main Entry Chunk | `dist/assets/index-BV8aj6ju.js` | `178.18 kB` | `57.61 kB` | Core app, Router, Auth, Login/Book/MyParcels |
| Lazy Route Chunk | `dist/assets/AgentPanel-OyGr1FR5.js` | `2.47 kB` | `1.09 kB` | Code-split `/agent` panel (`React.lazy`) |
| Stylesheet | `dist/assets/index-CMMV36mR.css` | `7.89 kB` | `2.22 kB` | Blush Rose & Deep Espresso Editorial styles |

---

## Task 5: Hub Caching (`GET /api/v1/hubs`) — MISS vs HIT Timings

| Request # | Cache Header (`X-Cache`) | Server Duration (`requestLogger`) | Client Round-Trip | Source |
| --- | --- | --- | --- | --- |
| Request 1 (Cold) | `MISS` | `13 ms` | `14.46 ms` | MongoDB `hubs` query + `cache.set('hubs:all', 60s)` |
| Request 2 (Warm) | `HIT` | `1 ms` | `1.76 ms` | In-memory `node-cache` lookup |
| Request 3 (Post `PATCH /api/v1/hubs/:id`) | `MISS` | `3 ms` | `3.54 ms` | Cache invalidated via `cache.del('hubs:all')` |

---

## Task 5: Scaling & Bottleneck Analysis

| Aspect | Current Implementation | Bottleneck at 10,000+ Concurrent Users | Production Upgrade |
| --- | --- | --- | --- |
| **Caching** | Single-process `node-cache` | Per-instance memory; cache not shared across horizontal workers | Centralized **Redis** cluster with pub/sub invalidation |
| **Async Notifications** | In-process `EventEmitter` (`parcelEvents`) | Lost on process crash/restart; shares Node event loop | Durable message broker (**BullMQ + Redis** / **RabbitMQ**) |
| **Database Queries** | Single MongoDB instance + compound index `{ customerId: 1, createdAt: -1 }` | Write/read saturation on a single primary node | MongoDB Replica Set (read preference `secondaryPreferred`) + sharding |
| **Authentication** | Stateless JWT (`1h` expiry) | Cannot revoke compromised tokens immediately without lookup | Short-lived JWT + Redis token blocklist / refresh tokens |
