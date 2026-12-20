# RideLedger — Route, Expense & Photo-Waypoint Tracker

## 1. Project Name and Description
**RideLedger** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built for motorcyclists and road-trippers to log rides, track fuel/toll/other expenses, share Google Maps route links publicly or privately, and attach **location-linked photo waypoints** so other riders can visit the exact same viewpoints.

**Problem solved:** Riders typically scatter trip expenses, route links, and photo spots across WhatsApp chats, notes apps, and galleries. RideLedger consolidates routes, distance, spend-per-kilometer metrics, and exact map-pinned photo stops in a single searchable workspace with an optional read-only community feed.

---

## 2. Features and Functionality
- **Personal Ride Log (`My Rides`):** Create, edit, search, and delete rides with origin, destination, distance (km), fuel cost, toll cost, other cost, date, and notes.
- **Live Expense Summary:** Displays total rides shown, total distance covered (km), and total spend (₹), plus cost-per-km on each ride card.
- **Google Maps Route Links:** Store and open pasted `http(s)` Google Maps route URLs without requiring a paid Maps SDK key.
- **Public / Private Visibility Toggle:** Keep rides private or publish them to the read-only **Community Routes** tab (`GET /api/rides/public`).
- **Location-Linked Photo Waypoints:** Attach multiple photo stops per ride, each with an image URL, exact spot name (e.g., *Mulshi Dam Viewpoint*), optional caption, and an optional Google Maps pin link (**View Exact Pin ↗**). Includes an `"Image unavailable"` fallback if an external image fails to load.
- **Accessible, Responsive Form Controls:** Visible `<label>` elements linked to every input (distance, fuel/toll/other costs, date, photo waypoints, and public sharing), responsive waypoint layout, and descriptive remove-button labels.
- **Search & Filtering:** Case-insensitive search across ride title, origin, destination, and photo waypoint location names.
- **Validation & Error Handling:** Mongoose schema validation for required fields, numeric bounds, and `http(s)` URLs; centralized JSON error handling for `400` (`ValidationError` / `CastError`), `404` (missing record / unknown route), and `500` server errors; inline form errors and retry banner on the frontend.

---

## 3. Technologies Used
- **Frontend:** React.js (Vite), Tailwind CSS v4 (`@tailwindcss/vite`), Fetch API
- **Backend:** Node.js, Express.js (ES Modules), CORS, dotenv
- **Database:** MongoDB Atlas with Mongoose ODM
- **Dev & AI Tooling:** VS Code, CodeZero (`frigga.code0`), Git/GitHub

---

## 4. Application Architecture

### Folder Structure
```text
RideLedger/
├── server/
│   ├── config/
│   │   └── db.js               # MongoDB connection setup
│   ├── middleware/
│   │   └── errorHandler.js     # 404 & centralized error middleware (400/500 JSON)
│   ├── models/
│   │   └── Ride.js             # Mongoose Ride schema + photoWaypointSchema subdocuments
│   ├── routes/
│   │   └── rides.js            # REST API endpoints (/api/rides, /api/rides/public)
│   ├── server.js               # Express app bootstrap & /api/health
│   ├── .env.example            # Environment variable template
│   └── package.json
├── client/
│   ├── src/
│   │   ├── component/
│   │   │   ├── RideForm.jsx    # Create/edit ride + accessible photo waypoint sub-form
│   │   │   └── RideCard.jsx    # Ride metrics, Google Maps link & photo pin grid w/ fallback
│   │   ├── App.jsx             # Tab state, API integration, summary strip & error banner
│   │   ├── App.css
│   │   ├── index.css           # Tailwind v4 entry (@import "tailwindcss";)
│   │   └── main.jsx
│   ├── vite.config.js          # Vite + Tailwind v4 + /api proxy to localhost:5000
│   └── package.json
├── docs/                       # Screenshots / demo media
├── .gitignore
└── README.md
```

### API Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check returning `{ status: "ok", service: "rideledger-api" }` |
| `GET` | `/api/rides` | List rides filtered by `?ownerToken=` and/or `?search=` |
| `GET` | `/api/rides/public` | Read-only feed of rides where `isPublic: true` (supports `?search=`) |
| `POST` | `/api/rides` | Create a new ride with validation (`201 Created` / `400 Bad Request`) |
| `PATCH` | `/api/rides/:id` | Update ride details, visibility, or `photos` waypoints (`200` / `400` / `404`) |
| `DELETE` | `/api/rides/:id` | Delete a ride by ID (`200` / `400` / `404`) |

> **Configuration note:** Keep `VITE_API_URL` empty during local development so the Vite proxy forwards `/api/...` to `http://localhost:5000`. In deployed/preview builds, set `VITE_API_URL` to the backend **origin only** (without a trailing `/api`).

---

## 5. Setup and Installation Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas cluster (free M0 tier) or local MongoDB instance

### 1. Clone the repository
```bash
git clone https://github.com/luckydhaleshwarc-cmyk/RideLedger.git
cd RideLedger
```

### 2. Install backend dependencies & configure `.env`
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` with your MongoDB connection string:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/rideledger?retryWrites=true&w=majority
```

### 3. Install frontend dependencies
```bash
cd ../client
npm install
```

---

## 6. Instructions to Run the Application

Run both servers in separate terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend UI (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open **`http://localhost:5173`** in your browser. Vite proxies `/api/*` requests directly to `http://localhost:5000`.

---

## 7. Screenshots or Short Demonstration
> Replace the placeholders below with screenshots saved in `docs/` before final submission.

- **My Rides & Summary Strip:** `<img width="1908" height="949" alt="image" src="https://github.com/user-attachments/assets/a0a1c20f-113b-44d5-baec-5f7378f36402" />
`
- **Community Routes Feed:** `<img width="1438" height="764" alt="image" src="https://github.com/user-attachments/assets/eb7745da-ae62-47eb-bb68-bdadaed00ac0" />
`
- 

---

## 8. AI Development Experience (CodeZero)
During development inside VS Code, I used the **CodeZero (`frigga.code0`)** extension to index the `RideLedger` workspace, trace data flow across the React frontend, Vite proxy, Express routes, and Mongoose schema, refine UI accessibility and broken-image handling, audit error-handling middleware, and draft a smoke-test checklist. Whenever the extension intermittently threw `ECONNREFUSED`, I reloaded the window or verified endpoints independently. Every suggestion and edit was reviewed before accepting and verified via linting, production build, browser testing, and direct API checks.

---

## 9. Specific CodeZero Tasks (Verification Log)

1. **Application Understanding & End-to-End API Flow (`App.jsx` → `routes/rides.js` → `models/Ride.js`)**
   - **Activity type:** Application understanding & API audit
   - **How CodeZero helped:** Traced request routing from `client/src/App.jsx` through the Vite `/api` proxy to Express (`server/routes/rides.js`), confirmed MongoDB startup ordering in `server/server.js`, verified `GET /api/rides`, `GET /api/rides/public`, `POST /api/rides`, `PATCH /api/rides/:id`, and `DELETE /api/rides/:id`, and flagged two real caveats: `VITE_API_URL` must stay empty (or origin-only, never ending in `/api`) to avoid `/api/api/rides/...`, and `PATCH`/`DELETE` currently look up records by `_id` without verifying `ownerToken`.
   - **What I independently verified:** Confirmed no route mismatch in the current working tree, checked that `VITE_API_URL` is not set to a `/api`-suffixed path during local dev, and noted the missing `ownerToken` ownership check under **Known Limitations**.
   - **Final outcome:** Kept the existing CRUD and public-feed routing as-is for the internship scope and documented the `VITE_API_URL` and `ownerToken` caveats honestly.

2. **Schema & Subdocument Validation Audit (`server/models/Ride.js`)**
   - **Activity type:** Database integration & validation review
   - **How CodeZero helped:** Audited `rideSchema` and `photoWaypointSchema` across URL checks (`isHttpUrl`), required fields, optional URL defaults, numeric bounds, and `PATCH` update-validator behavior, noting that `isHttpUrl` checks scheme/syntax only (allowing localhost, private IPs, or credentials) and that `fuelCost`, `tollCost`, `otherCost`, and `distanceKm` have no upper bound or decimal precision cap.
   - **What I independently verified:** Checked the current working tree to confirm `server/models/Ride.js` had no uncommitted changes, verified required/trimmed field constraints and non-negative cost bounds, and recorded the edge cases (single-character `origin`/`destination`/`locationName`, nullable optional URLs, and potential `null` bypass on numeric fields).
   - **Final outcome:** Left `Ride.js` unchanged for the internship scope and documented the URL/numeric validation boundaries in the verification log and **Known Limitations**.

3. **UI/UX Accessibility & Component Polish (`client/src/component/RideForm.jsx`, `client/src/component/RideCard.jsx`)**
   - **Activity type:** Component refactoring & usability debugging
   - **How CodeZero helped:** Added visible, accessible `<label>` elements linked to every input in `RideForm.jsx` (including the previously unlabeled `fuelCost`, `tollCost`, and `otherCost` fields, plus `distance`, `date`, photo waypoint inputs, and the public-sharing checkbox), made the waypoint layout responsive with descriptive remove-button labels, and added an `"Image unavailable"` fallback in `RideCard.jsx` for broken photo URLs without impacting sibling photos. Backend payload and API behavior remained unchanged.
   - **What I independently verified:** Confirmed lint and production build passed, then manually tested the live UI in the browser—checking that all field labels display clearly, the waypoint row adapts cleanly across viewports, and interactions work as expected without regressions.
   - **Final outcome:** Shipped clearer, more accessible form controls and resilient photo waypoint rendering in `RideForm.jsx` and `RideCard.jsx`.

4. **Error-Handling Middleware & Edge-Case Audit (`server/middleware/errorHandler.js`, `server/server.js`)**
   - **Activity type:** Debugging, error-handling & API robustness review
   - **How CodeZero helped:** Verified middleware ordering in `server/server.js` (`notFound` followed by `errorHandler` mounted after the API routes), confirmed that `ValidationError` and `CastError` return HTTP `400` with `{ "error": err.message }`, confirmed that `500` errors return a generic `"Internal server error"` message with no stack traces leaked, and flagged that `400`/`404` payloads may echo the invalid value or requested URL.
   - **What I independently verified:** Checked that neither server file had uncommitted changes, then confirmed via direct requests (`GET /api/health`, malformed ObjectId, and an unknown route) that clean JSON responses are returned without stack traces.
   - **Final outcome:** Retained the centralized error-handling setup as-is and documented the echoed-value caveat in the verification log.

5. **Smoke-Test Checklist & Current Limitations Audit (`README.md` & E2E Flow)**
   - **Activity type:** Testing & limitations review
   - **How CodeZero helped:** Produced a manual smoke-test checklist covering ride creation, search/public-feed filtering, editing/visibility toggles, deletion, and photo-waypoint rendering (including broken-image fallback), and surfaced four concrete limitations: `ownerToken` is not authentication (missing `ownerToken` can expose broader reads, and update/delete routes don't enforce ownership), listings are unpaginated, search input is passed directly as a regular expression (metacharacters behave as patterns), and external photo URLs can fail or disappear.
   - **What I independently verified:** Reviewed each checklist step against the app's CRUD, search, public/private toggle, and waypoint flows, and noted the regex-escaping, pagination, auth, and external-host caveats for documentation.
   - **Final outcome:** Captured the verified smoke-test workflow and recorded the four technical limitations in `README.md`.

---

## Smoke-Test Checklist
- **Create:** Log a ride with required title, origin, destination, and distance; optionally add costs, date, notes, map URL, and photos. Save, confirm it appears under **My Rides**, then reload and confirm persistence.
- **Read & Filter:** Search rides by title, route endpoint, or photo spot. In **Community Routes**, confirm public rides appear and private rides do not.
- **Update:** Edit a ride's details and save; verify changes persist. Toggle it public/private and confirm it moves into or out of **Community Routes**.
- **Delete:** Delete a ride and confirm it disappears from the list.
- **Photo Waypoints:** Add an image URL and spot name, with optional pin URL and caption. Save and verify the image, caption, and pin link; try a broken image URL and confirm the `"Image unavailable"` fallback appears.

---

## Known Limitations
- **Ownership via browser token (no full authentication):** `ownerToken` is a client-side identifier stored in `localStorage`, not JWT/session authentication. Reads without `ownerToken` can return all rides, and `PATCH`/`DELETE` routes look up documents by ID without enforcing ride ownership.
- **Unpaginated ride listings:** Queries load and sort the full matching result set from MongoDB.
- **Unescaped regex search:** Search input is passed directly as a regular expression, so regex metacharacters behave as patterns rather than literal text.
- **External image URLs instead of file uploads:** Photo waypoints store direct `http(s)` image URLs rather than uploading binary files to cloud storage (S3/Cloudinary), so display depends on external hosts remaining available.
- **URL & numeric validation boundaries:** `isHttpUrl` validates syntax/scheme only (not host safety or reachability), and numeric cost/distance fields have no upper bound or decimal precision cap.
- **Pasted Google Maps links instead of embedded Maps SDK:** Route links and photo pins open directly in Google Maps in a new tab to avoid paid Maps API billing.
- **Manual testing:** Verification was performed via linting, production build, manual browser QA, and direct HTTP checks rather than an automated test suite.

---

## License
MIT
