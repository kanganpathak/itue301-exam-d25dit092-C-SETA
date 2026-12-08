# ITUE301 Practical Exam Report — SwiftParcel (Set A)

- **Name / Roll No:** `D25DIT092`
- **Batch:** `C`
- **Course:** ITUE301 — Advanced Web Development Frameworks
- **GitHub Repo:** https://github.com/kanganpathak/itue301-exam-d25dit092-C-SETA.git

---

## 1. MyParcelsPage (`ParcelCard` with Status Badges & Filter)

> Capture the `/my-parcels` screen in the browser showing booked/updated `ParcelCard` components, status badges, optional `EXPRESS` tag, and the client-side status filter dropdown.

![Screenshot 1: MyParcelsPage with ParcelCards, Status Badges, and Filter](./screenshots/01-my-parcels.png)

---

## 2. Postman — `POST /api/v1/parcels` Returning `201 Created`

> Capture Postman showing the `POST http://localhost:5000/api/v1/parcels` request with `Authorization: Bearer <token>`, JSON body, `201 Created` status, and server-computed `charge` + `trackingId`.

![Screenshot 2: Postman POST /api/v1/parcels 201 Created](./screenshots/02-postman-create-parcel-201.png)

---

## 3. Postman — `400` / `409` Error Response (Task 4)

> Capture Postman showing either a `400 Bad Request` (e.g., invalid `weightKg: 45` caught by `validateParcel`) or `409 Conflict` (duplicate email on `POST /api/v1/auth/register`).

![Screenshot 3: Postman 400 or 409 Error Response](./screenshots/03-postman-error-400-409.png)

---

## 4. Vite Production Build Output & Network Tab (`Slow 3G`)

> Capture the `npm run build` terminal output showing the separate `AgentPanel-*.js` lazy chunk alongside Chrome DevTools **Network** tab throttled to **Slow 3G** when navigating to `/agent`.

### Measured Bundle Sizes

| Chunk | File | Raw Size | Gzip Size |
| --- | --- | --- | --- |
| Main Entry | `dist/assets/index-BV8aj6ju.js` | `178.18 kB` | `57.61 kB` |
| Lazy Agent Route | `dist/assets/AgentPanel-OyGr1FR5.js` | `2.47 kB` | `1.09 kB` |
| Stylesheet | `dist/assets/index-CMMV36mR.css` | `7.89 kB` | `2.22 kB` |

![Screenshot 4: Build Output and Chrome DevTools Slow 3G Network Tab](./screenshots/04-build-and-slow3g.png)

---

## 5. Postman Headers — `X-Cache: MISS` then `X-Cache: HIT`

> Capture Postman response headers for `GET http://localhost:5000/api/v1/hubs` showing `X-Cache: MISS` on the first request and `X-Cache: HIT` on the second request.

| Request | `X-Cache` Header | Measured Server Time |
| --- | --- | --- |
| Request 1 (Cold) | `MISS` | `13 ms` |
| Request 2 (Warm) | `HIT` | `1 ms` |

![Screenshot 5: Postman X-Cache MISS then HIT Headers](./screenshots/05-postman-xcache-miss-hit.png)

---

## 6. Console Log — HTTP `POST` Response Before `[NOTIFY] done`

> Capture the backend terminal showing `[POST] /api/v1/parcels 201 ...ms` and `[NOTIFY] start ...` logged immediately, followed ~2000 ms later by `[NOTIFY] done ...`.

![Screenshot 6: Console Log Showing Non-Blocking Notification](./screenshots/06-console-notify-async.png)

---

## 7. MongoDB Compass / Atlas — Saved `Parcel` Document

> Capture MongoDB Compass (or Atlas) inspecting the `swiftparcel.parcels` collection showing a persisted parcel document with `trackingId`, `customerId`, `originHubId`, `charge`, `status`, `createdAt`, and `updatedAt`.

![Screenshot 7: MongoDB Compass Saved Parcel Document](./screenshots/07-mongodb-parcel.png)

---

## 8. Richardson Maturity Model & Scaling Notes

- **RMM Level:** **Level 2** — Resource URIs (`/api/v1/hubs`, `/api/v1/parcels`), HTTP verbs (`GET`, `POST`, `PATCH`), and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without Level 3 HATEOAS `_links`.
- **Scaling Upgrades for 10,000+ Concurrent Users:** Replace in-process `node-cache` with **Redis**, move `EventEmitter` notifications to **BullMQ / RabbitMQ**, and scale MongoDB with a **Replica Set / Sharding** backed by `{ customerId: 1, createdAt: -1 }`.
