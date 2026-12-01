# Bengaluru Newcomer Marketplace — Complete Technology Stack Guide

> **Team Study & Viva Reference Guide**  
> Verified Local Assistance Marketplace for City Newcomers (with Bengaluru AI Newcomer Assistant)

---

## Quick Summary Table

| Layer | Technologies Used | Main Directory / Entry Point |
| :--- | :--- | :--- |
| **Web Admin Dashboard** | React `18.3.1`, Vite `^5.2.11`, Tailwind CSS `^3.4.3`, Lucide React `^0.383.0` | [`admin-web/src/App.jsx`](../admin-web/src/App.jsx) |
| **Mobile App** | React Native `0.74.5`, Expo `~51.0.0`, React Navigation `6`, `expo-secure-store`, `expo-image-picker` | [`app/App.js`](../app/App.js) |
| **Backend Server** | Node.js, Express.js `^4.19.2`, CORS, dotenv, Multer `^1.4.5-lts.1` | [`backend/server.js`](../backend/server.js) |
| **Database** | MySQL (`mysql2 ^3.9.7`) with automatic SQLite3 (`^6.0.1`) fallback (`marketplace.db`) | [`backend/src/db/pool.js`](../backend/src/db/pool.js) |
| **Auth & Security** | JWT (`jsonwebtoken ^9.0.2`), password hashing (`bcryptjs ^2.4.3`), RBAC middleware | [`backend/src/middleware/auth.js`](../backend/src/middleware/auth.js) |
| **AI / Generative AI** | Google Gemini REST API (`gemini-2.0-flash`) Function Calling + Local Tool-Calling Fallback Engine | [`backend/src/services/aiAgent.js`](../backend/src/services/aiAgent.js) |
| **Ranking Algorithm** | Explainable Multi-Factor Linear Scoring + Ma et al. Bayesian Smoothing | [`backend/src/services/ranking.js`](../backend/src/services/ranking.js) |

---

## 1. Web Frontend Technology (`admin-web/`)

- **What it is:** The web interface running in a desktop browser, built with **React 18** (component-based UI library), **Vite** (fast development server and bundler), and **Tailwind CSS** (utility classes for styling).
- **Why it is used:** Administrators need a desktop dashboard to inspect uploaded government ID proofs, investigate safety reports, track the 20% platform commission, run Viva sensitivity tests, and test the AI Assistant.
- **Where it is used in code:**
  - `admin-web/index.html` — Base HTML shell.
  - `admin-web/src/main.jsx` — Mounts React into the DOM.
  - `admin-web/src/App.jsx` — Single-page dashboard with 5 tabs (`experts`, `reports`, `bookings`, `algorithm`, `ai_assistant`).
- **How it works with other technologies:** Uses browser `fetch()` to call REST endpoints on `http://localhost:5000/api`, sending the admin's JWT token in `Authorization: Bearer <token>`.
- **Real-world example:** An admin logs in (`admin@bengaluruhelp.in`), opens the **Pending** filter, clicks **"Inspect ID Document Proof"** on Suresh Gowda's card, and approves or rejects the application with audit remarks.

---

## 2. Mobile Application Technology (`app/`)

- **What it is:** A cross-platform mobile application written in JavaScript using **React Native (`0.74.5`)** and **Expo SDK `~51.0.0`**, with **React Navigation 6** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`). *(Note: The project uses plain JavaScript `.js` files, not TypeScript.)*
- **Why it is used:** Newcomers need mobile access while touring PGs or testing commute routes, and local experts need to accept/reject bookings and update weekly slots from their phones.
- **Where it is used in code:**
  - `app/App.js` — Checks saved token on startup and switches between `AuthStack`, `NewcomerTabs`, and `ExpertTabs`.
  - `app/src/navigation/NewcomerTabs.js` — Bottom tabs for **Find Experts**, **AI Assistant**, **My Bookings**, and **My Profile**.
  - `app/src/navigation/ExpertTabs.js` — Expert role tabs for requests, availability, and verification status.
  - `app/src/screens/newcomer/AiAssistantScreen.js` — Mobile chat UI for the Bengaluru AI Newcomer Assistant.
- **How it works with other technologies:** All API requests flow through `app/src/api/client.js`, which attaches the JWT stored in `expo-secure-store` (with an in-memory fallback for Expo Web) and routes to `http://10.0.2.2:5000/api` on Android emulator or `http://localhost:5000/api` on iOS/Web (`app/src/config.js`).
- **Real-world example:** Newcomer Rohit logs in, taps **Find Experts** (`HomeScreen.js`), selects Koramangala + PG Discovery + Hindi + Saturday Morning, and sees ranked cards (`ExpertCard.js`) with match percentages and reason chips.

---

## 3. Admin Dashboard Technology (`admin-web/`)

- **What it is:** A Role-Based Admin Console built using **React 18.3**, **Tailwind CSS 3.4**, and **Lucide React** icons (`ShieldCheck`, `AlertTriangle`, `BarChart3`, `Bot`, `Sparkles`).
- **Why it is used:** A peer-to-peer marketplace must verify identity documents before experts go public, moderate abuse reports, verify financial commissions, and allow examiners to test algorithm stability during Viva.
- **Where it is used in code:**
  - Frontend UI: `admin-web/src/App.jsx`
  - Backend logic: `backend/src/controllers/adminController.js` and `backend/src/routes/admin.js`
- **How it works with other technologies:** Calls `/api/admin/experts`, `/api/admin/reports`, `/api/admin/bookings`, `/api/admin/sensitivity`, and `/api/ai/*` endpoints protected by `authenticateToken` and `requireRole('admin')`.
- **Real-world example:** In the **Bookings & Financials** tab, every booking shows the exact 80/20 revenue split (e.g., on an ₹899 booking, ₹179.80 is platform commission and ₹719.20 goes to the expert).

---

## 4. Backend Technology (`backend/`)

- **What it is:** A server-side JavaScript application powered by **Node.js** and **Express.js (`^4.19.2`)**.
- **Why it is used:** Centralizes all business logic, security checks, concurrency locking, ranking calculations, and LLM tool execution so clients cannot bypass pricing, verification, or booking rules.
- **Where it is used in code:**
  - `backend/server.js` — Configures CORS, JSON parsing, static `/uploads/photos`, health check (`/api/health`), and mounts 8 route groups (`/api/auth`, `/api`, `/api/experts/search`, `/api/experts`, `/api/bookings`, `/api/reviews`, `/api/reports`, `/api/admin`, `/api/ai`).
  - `backend/src/controllers/` — Handles request validation, SQL queries, and responses.
  - `backend/src/middleware/` — JWT verification, role checks, and Multer file uploads.
- **How it works with other technologies:** Express receives HTTP requests from `app/` or `admin-web/`, runs middleware, executes controller logic against `pool.js`, and responds with JSON.
- **Real-world example:** When a user books an expert via `POST /api/bookings` (`bookingController.js`), the backend checks that the expert is `verified` and `active`, calculates the 20% commission on the server, checks slot conflicts inside a transaction, and returns `201 Created`.

---

## 5. Database Technology (`backend/src/db/`)

- **What it is:** A dual-mode relational SQL database setup:
  1. **MySQL 8.0+** (`mysql2 ^3.9.7`) for full production ACID transactions and `SELECT ... FOR UPDATE` row locking.
  2. **SQLite3 (`^6.0.1`)** zero-config fallback (`marketplace.db`) via `sqliteAdapter.js` that auto-creates and seeds tables if MySQL is not running or configured.
- **Why it is used:** Guarantees strict data integrity across users, experts, services, bookings, reviews, verifications, and safety reports. `ON DELETE RESTRICT` prevents deleting records with financial or review history.
- **Where it is used in code:**
  - `backend/src/db/schema.sql` — 13 relational tables (`users`, `areas`, `languages`, `experts`, `expert_languages`, `expert_areas`, `services`, `expert_services`, `availability_slots`, `bookings`, `reviews`, `verifications`, `reports`).
  - `backend/src/db/seed.sql` — Pre-populates 25 Bengaluru areas, 8 languages, 11 services, 6 experts, bookings, reviews, and a sample report.
  - `backend/src/db/pool.js` — Exports unified `query()`, `execute()`, and `pool.getConnection()`.
- **How it works with other technologies:** Controllers call `query()` or `pool.getConnection()`. If MySQL connection fails (`ECONNREFUSED` / `EACCES` / `ER_ACCESS_DENIED_ERROR`), `pool.js` transparently switches to `sqliteAdapter.js`.
- **Real-world example:** The `reviews` table enforces `booking_id INT NOT NULL UNIQUE`, guaranteeing at the database level that a customer can submit at most one review per completed booking.

---

## 6. Authentication and Authorization (`backend/src/middleware/`)

- **What it is:**
  - **Password Hashing:** `bcryptjs` (`^2.4.3`, 10 salt rounds) so plain-text passwords are never stored.
  - **Token Auth:** JSON Web Tokens (`jsonwebtoken ^9.0.2`, 7-day expiry) signed with `JWT_SECRET`.
  - **RBAC:** Role-Based Access Control enforcing `user`, `expert`, or `admin` roles.
- **Why it is used:** Protects accounts, secures admin verification actions, and allows public AI browsing via `optionalAuth` while requiring strict `authenticateToken` for `POST /api/ai/confirm-booking`.
- **Where it is used in code:**
  - `backend/src/controllers/authController.js` — `register()` and `login()`.
  - `backend/src/middleware/auth.js` — `authenticateToken` and `optionalAuth`.
  - `backend/src/middleware/roles.js` — `requireRole(...)`.
- **How it works with other technologies:** Login returns a signed JWT (`{ user_id, email, role }`). The mobile app stores it via `expo-secure-store` and the web console via `localStorage`, sending it in `Authorization: Bearer <token>`.
- **Real-world example:** Only accounts with `role === 'admin'` pass `requireRole('admin')` to approve or suspend experts.

---

## 7. AI & Generative AI Technologies (`backend/src/services/aiAgent.js` & `aiTools.js`)

- **What it is:** An LLM-powered **Tool-Calling (Function Calling) Agent** integrated with **Google Gemini (`gemini-2.0-flash`)** over Node's native `fetch` REST API, paired with a zero-config **Local Tool-Calling Fallback Engine** when `GEMINI_API_KEY` is not set.
- **Why it is used:** Lets newcomers ask natural-language questions (e.g., *"Find student PG help in Koramangala on Saturday morning"* or *"Plan my relocation to Whitefield"*) and converts them into real database queries, explainable recommendations, 4-phase settlement plans, and confirmation-gated booking drafts.
- **Where it is used in code:**
  - `backend/src/services/aiTools.js` — Implements 5 real database tools:
    1. `search_experts` (calls `rankExperts()` from `ranking.js`)
    2. `get_expert_details` (fetches profile, services, slots, and verified reviews)
    3. `check_availability` (checks recurring slots + booking conflicts)
    4. `get_settlement_plan` (generates 4-phase plan with matched experts)
    5. `initiate_booking_draft` (prepares booking summary + 20% commission without writing to DB)
  - `backend/src/services/aiAgent.js` — Declares `GEMINI_FUNCTION_DECLARATIONS`, executes the multi-turn tool-calling loop, and provides the local fallback engine.
  - `backend/src/controllers/aiController.js` & `backend/src/routes/ai.js` — Exposes `/api/ai/chat`, `/api/ai/status`, and `/api/ai/confirm-booking`.
- **How it works with other technologies:** The backend keeps `GEMINI_API_KEY` strictly in `backend/.env` (never exposed to frontend). When the LLM invokes a tool, the backend queries MySQL/SQLite, returns factual results to the LLM, and sends structured JSON cards (`experts`, `settlementPlan`, `bookingDraft`) to the Mobile App and Web Dashboard.
- **Real-world example:** Asking *"Book Kavitha Rao for Saturday morning"* calls `initiate_booking_draft()`, displays a ₹499 summary card (₹99.80 commission, ₹399.20 expert payout), and waits for the user to click **Confirm & Request Booking** before calling `bookingController.createBooking()`.

---

## 8. APIs and Communication

- **What it is:** **REST API** over HTTP returning JSON, plus `multipart/form-data` for image/PDF uploads via **Multer (`^1.4.5-lts.1`)**.
- **Key Route Groups (`backend/server.js`):**
  - `/api/auth` — Register, login, current user (`/me`)
  - `/api/services`, `/api/areas`, `/api/languages` — Reference lookup data
  - `/api/experts/search` & `/api/experts/:id` — Ranked search, profiles, reviews, availability updates
  - `/api/bookings` — Create, list, accept/reject, complete, mock pay
  - `/api/reviews` & `/api/reports` — Verified post-completion reviews & safety reports
  - `/api/admin` — Verification decisions, suspensions, financials, sensitivity analysis
  - `/api/ai` — AI chat, status, and booking confirmation
- **How it works with other technologies:** Mobile (`app/src/api/*.js`) and Web (`admin-web/src/App.jsx`) act as thin clients consuming these endpoints over CORS-enabled HTTP.
- **Real-world example:** Expert registration/application (`POST /api/experts/apply`) uses Multer (`upload.js`) to save profile photos in `uploads/photos/` and ID proofs in `uploads/id_docs/`. Only `/uploads/photos` is served statically; ID documents remain private to admins.

---

## 9. Recommendation and Ranking Algorithm (`backend/src/services/ranking.js`)

- **What it is:** An **Explainable Multi-Factor Linear Scoring Model** combined with **Bayesian Trust Smoothing (Ma et al.)**.
- **Formula:**
  $$\text{Score} = 0.40 \cdot S + 0.20 \cdot L + 0.20 \cdot T + 0.10 \cdot G + 0.10 \cdot A$$
  - **S (0.40):** Service coverage (`matched needs / requested needs`)
  - **L (0.20):** Locality match (`1` if expert covers requested area, else `0`)
  - **T (0.20):** Bayesian Trust Score:
    $$\text{Smoothed Rating} = \frac{C \cdot m + \sum \text{ratings}}{C + n}, \quad T = \frac{\text{Smoothed Rating} - 1}{4}$$
    with prior strength $C = 5$ and platform baseline $m = 4.0$.
  - **G (0.10):** Language match (`matched languages / requested languages`)
  - **A (0.10):** Slot availability (`1` if free at requested `weekday_slot`, else `0`)
- **Why it is used:** Prevents a brand-new expert with a single `5.0` review from outranking a proven veteran with 50 reviews averaging `4.8`. Also generates transparent **Reason Chips** (e.g., *"Covers all 2 requested needs"*, *"Knows Koramangala"*).
- **Where it is used in code:** Shared by both normal search (`searchController.js`) and the AI Agent (`aiTools.js`), ensuring zero duplication.
- **Verification:** `backend/test/ranking.test.js` proves Established Expert B (`0.986`) outranks New Expert A (`0.958`) and Busy Expert C (`0.689`), with **10/10 (100%)** Top-3 stability under $\pm 10\%$ weight sensitivity tests.

---

## 10. Development Tools and Libraries

- **`dotenv` (`^16.4.5`):** Loads `PORT`, `JWT_SECRET`, `DB_PASSWORD`, `COMMISSION_RATE`, `RANKING_C`, `GEMINI_API_KEY` from `.env`.
- **`cors` (`^2.8.5`):** Allows cross-origin requests from Vite (`localhost:3000`) and Expo (`localhost:8081`).
- **`vite` (`^5.2.11`) + `postcss` + `autoprefixer` + `tailwindcss`:** Compiles the admin web React + Tailwind bundle (`npm run build`).
- **`@expo/vector-icons`, `react-native-safe-area-context`, `react-native-screens`:** Mobile UI layout and safe-area handling.
- **Automated Test Scripts (`backend/test/`):**
  - `ranking.test.js` — Section 7 math & sensitivity tests.
  - `ai.test.js` — AI tools and natural-language routing tests.
  - `ai.e2e.test.js` — Controller integration + transactional booking confirmation tests.

---

## 11. Project Architecture and Folder Structure

```text
bengaluru-newcomer-marketplace/
├── backend/                     # Node.js + Express REST API + AI Agent
│   ├── server.js                # Entry point (Port 5000)
│   ├── .env / .env.example      # Server, DB, Ranking, and Gemini API config
│   ├── src/
│   │   ├── controllers/         # auth, reference, expert, search, booking, review, report, admin, ai
│   │   ├── db/                  # schema.sql, seed.sql, pool.js, sqliteAdapter.js, initDb.js
│   │   ├── middleware/          # auth.js, roles.js, upload.js
│   │   ├── routes/              # Express routers mounted in server.js
│   │   └── services/            # ranking.js, aiTools.js, aiAgent.js
│   ├── test/                    # ranking.test.js, ai.test.js, ai.e2e.test.js
│   └── uploads/                 # photos/ and id_docs/
├── app/                         # React Native (Expo SDK 51) Mobile App
│   ├── App.js                   # Role-based auth router
│   └── src/
│       ├── api/                 # client.js, auth.js, experts.js, bookings.js, ai.js, etc.
│       ├── components/          # ExpertCard, ReasonChips, SlotPicker, StatusBadge
│       ├── navigation/          # AuthStack, NewcomerTabs, ExpertTabs
│       └── screens/             # auth/, newcomer/ (incl. AiAssistantScreen.js), expert/
└── admin-web/                   # React 18 + Vite + Tailwind Admin & AI Console
    └── src/App.jsx              # 5-tab management & AI assistant web interface
```
