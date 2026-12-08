SwiftParcel Report Capture & Export Guide (D25DIT092 — Set A)
================================================================

1. Quick Health Check Before Taking Screenshots
----------------------------------------------
Terminal 1 (Backend):
  cd backend
  node seed.js
  node server.js

Terminal 2 (Smoke Test):
  node verify-api.js

Terminal 3 (Frontend):
  cd frontend
  npm run dev


2. Manual Screenshots Required (save into report/screenshots/)
--------------------------------------------------------------
Create the folder `report/screenshots/` and save these 7 PNG files:

  [1] report/screenshots/01-my-parcels.png
      Tool: Browser (http://localhost:5173/my-parcels)
      What to show: Logged-in customer view showing ParcelCards with status
      badges (and an EXPRESS tag if booked with express) + status filter dropdown.

  [2] report/screenshots/02-postman-create-parcel-201.png
      Tool: Postman
      What to show: POST http://localhost:5000/api/v1/parcels with Bearer JWT,
      JSON body, and 201 Created response showing generated trackingId & charge.

  [3] report/screenshots/03-postman-error-400-409.png
      Tool: Postman
      What to show: Either POST /api/v1/parcels with invalid input (e.g.
      weightKg: 45) returning 400, OR duplicate POST /api/v1/auth/register
      returning 409 Conflict.

  [4] report/screenshots/04-build-and-slow3g.png
      Tool: Terminal + Chrome DevTools (Network tab -> Slow 3G)
      What to show: `npm run build` output listing the separate
      `AgentPanel-*.js` lazy chunk AND Chrome DevTools Network tab under
      Slow 3G loading the `AgentPanel` chunk when opening `/agent`.

  [5] report/screenshots/05-postman-xcache-miss-hit.png
      Tool: Postman
      What to show: Response Headers tab for GET http://localhost:5000/api/v1/hubs
      showing `X-Cache: MISS` on the first call and `X-Cache: HIT` on the second.

  [6] report/screenshots/06-console-notify-async.png
      Tool: Backend Terminal (`node server.js`)
      What to show: `[POST] /api/v1/parcels 201 ...ms` and `[NOTIFY] start`
      appearing immediately, followed ~2000 ms later by `[NOTIFY] done`.

  [7] report/screenshots/07-mongodb-parcel.png
      Tool: MongoDB Compass or MongoDB Atlas
      What to show: A saved document inside `swiftparcel.parcels` showing
      trackingId, customerId, originHubId, weightKg, serviceType, charge, status.


3. Generating D25DIT092_SetA_Report.pdf
--------------------------------------
Once all 7 screenshots are saved in `report/screenshots/`:

  Option A (Automated via installed Edge/Chrome):
    node report/generate-pdf.js

  Option B (Manual):
    Open `report/report-template.html` in Chrome/Edge -> Ctrl+P ->
    Save as PDF -> name it `D25DIT092_SetA_Report.pdf`.
