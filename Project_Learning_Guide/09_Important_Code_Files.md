# 09. Important Code Files: Comprehensive Walkthrough & Viva Guide

This document deconstructs the **20 most critical source code files** in the **Bengaluru Newcomer Marketplace** codebase. For each file, we break down its role, architectural connections, key functions, and what you should explain to your professors in your viva.

---

## 1. `backend/server.js`
- **Location**: `backend/server.js`
- **Purpose**: The primary HTTP server entry point for the Node.js backend.
- **Key Lines & Implementation**:
  - `app.use(cors(...))`: Allows requests from mobile and web origins with custom headers.
  - `app.use(express.json())`: Parses incoming JSON body streams into `req.body`.
  - `app.use('/uploads/photos', express.static(...))`: Statically serves expert photos.
  - Mounts 8 router modules (`/api/auth`, `/api/experts`, `/api/bookings`, etc.).
  - Centralized 4-argument error handler (`err, req, res, next`).
  - Calls `testConnection()` from `pool.js` on startup.
- **Viva Defense**: *"This file initializes Express, attaches security middleware like CORS and JSON parsers, registers modular API routes, and triggers the database connection handshake."*

---

## 2. `backend/src/db/schema.sql`
- **Location**: `backend/src/db/schema.sql`
- **Purpose**: Defines the 13 relational tables, column definitions, data types, indexes, and constraints.
- **Key Concepts**:
  - `ON DELETE RESTRICT`: Protects against orphan records (e.g., users cannot be deleted if active bookings exist).
  - `UNIQUE KEY uq_expert_slot (expert_id, weekday, time_slot)`: Guarantees an expert cannot have duplicate schedule slots.
  - `booking_id INT NOT NULL UNIQUE` in `reviews`: Enforces the business rule that a completed booking can only ever be reviewed once.
- **Viva Defense**: *"The schema is strictly normalized to Third Normal Form (3NF), using surrogate auto-increment primary keys and foreign key constraints to prevent data anomalies."*

---

## 3. `backend/src/db/pool.js`
- **Location**: `backend/src/db/pool.js`
- **Purpose**: Dual-engine database connection manager providing automated fallback.
- **Key Functions**:
  - `poolConfig`: Configures MySQL 2 connection pool (connectionLimit: 10, queueLimit: 0).
  - `query(sql, params)` & `execute(sql, params)`: Automatically routes queries to live MySQL or switches to embedded SQLite (`sqliteAdapter.js`) if MySQL is unavailable.
  - `poolWrapper.getConnection()`: Implements transaction mocking (`beginTransaction`, `commit`, `rollback`) across both engines.
- **Viva Defense**: *"This implements the Adapter Design Pattern to achieve zero-config deployment. If MySQL is not running on the examiner's laptop, the server gracefully switches to SQLite without crashing."*

---

## 4. `backend/src/db/sqliteAdapter.js`
- **Location**: `backend/src/db/sqliteAdapter.js`
- **Purpose**: Translates MySQL queries to SQLite 3 and manages the local `marketplace.db` file.
- **Key Implementation**:
  - Auto-translates MySQL dialect (`INT AUTO_INCREMENT` $\rightarrow$ `INTEGER PRIMARY KEY AUTOINCREMENT`, `ON UPDATE CURRENT_TIMESTAMP` removal).
  - Executes schema creation and seed insertion on first run.
- **Viva Defense**: *"Provides embedded persistence for testing and standalone offline demonstrations."*

---

## 5. `backend/src/middleware/auth.js`
- **Location**: `backend/src/middleware/auth.js`
- **Purpose**: Enforces stateless JWT authentication on protected endpoints.
- **Key Functions**:
  - `authenticateToken(req, res, next)`: Extracts token from `Authorization: Bearer <token>`, verifies signature using `jwt.verify(token, JWT_SECRET)`, queries database to confirm user is active (not suspended), and attaches user to `req.user`.
  - `generateToken(user)`: Generates signed JWT token with a 7-day expiration.
- **Viva Defense**: *"Because tokens are cryptographically signed, the server does not need to query a Redis session store for every request, improving horizontal scalability."*

---

## 6. `backend/src/middleware/roles.js`
- **Location**: `backend/src/middleware/roles.js`
- **Purpose**: Role-based access control (RBAC) guard.
- **Key Implementation**:
  - `requireRole(...allowedRoles)`: Higher-order function returning Express middleware. Compares `req.user.role` against authorized roles (e.g., `'expert'` or `'admin'`). Returns `403 Forbidden` if unauthorized.
- **Viva Defense**: *"Prevents Privilege Escalation attacks by verifying roles at the route level before controller execution."*

---

## 7. `backend/src/middleware/upload.js`
- **Location**: `backend/src/middleware/upload.js`
- **Purpose**: Multer disk storage engine for handling file uploads.
- **Key Implementation**:
  - Segregates storage: Public photos saved to `backend/uploads/photos/`; private ID proofs saved to `backend/uploads/id_docs/`.
  - Enforces 5 MB file size limit and checks extensions (`.jpg`, `.jpeg`, `.png`, `.pdf`, `.webp`).
- **Viva Defense**: *"Critical for security: ID documents (Aadhaar cards) are stored in a private directory and never exposed via static file serving."*

---

## 8. `backend/src/controllers/authController.js`
- **Location**: `backend/src/controllers/authController.js`
- **Purpose**: Handles user registration, login authentication, and profile retrieval.
- **Key Functions**:
  - `register(req, res)`: Hashes passwords with `bcrypt.hash(password, 10)`, creates user, and provisions linked `experts` row if role is `'expert'`.
  - `login(req, res)`: Verifies user existence, checks for suspension, compares password via `bcrypt.compare`, and issues JWT.
  - `getMe(req, res)`: Returns fresh profile details for the authenticated user.
- **Viva Defense**: *"Passwords are never stored in plaintext. We use bcrypt with a salt factor of 10, protecting against rainbow table attacks."*

---

## 9. `backend/src/controllers/searchController.js`
- **Location**: `backend/src/controllers/searchController.js`
- **Purpose**: Coordinates the multi-attribute query and feeds candidate data to the Bayesian ranking engine.
- **Key Implementation**:
  - Parses query filters (`area`, `needs`, `language`, `slot`, `category`).
  - Executes SQL hard filter: Only verified experts belonging to active users.
  - Hydrates services, areas, languages, and availability slots across candidates.
  - Computes platform-wide average rating $m$.
  - Dispatches candidates to `rankExperts(...)` in `ranking.js`.
- **Viva Defense**: *"Separates database data retrieval from mathematical ranking logic, maintaining clean software separation of concerns."*

---

## 10. `backend/src/services/ranking.js`
- **Location**: `backend/src/services/ranking.js`
- **Purpose**: Implements the M4 Explainable Trust-Aware Matching & Bayesian Ranking Algorithm.
- **Key Functions**:
  - `calculateTrust(expert, m, C)`: Calculates smoothed Bayesian rating and rescales to $[0, 1]$.
  - `scoreExpert(expert, request)`: Evaluates weights: $0.40 \cdot S + 0.20 \cdot L + 0.20 \cdot T + 0.10 \cdot G + 0.10 \cdot A$.
  - `rankExperts(...)`: Sorts candidates descending by composite score.
  - `performSensitivityAnalysis(...)`: Alters weights by $+/- 10\%$ to prove algorithmic stability.
- **Viva Defense**: *"This is our core algorithmic contribution: eliminating the 1-review 5-star cold-start anomaly using an empirical Bayesian prior."*

---

## 11. `backend/src/controllers/bookingController.js`
- **Location**: `backend/src/controllers/bookingController.js`
- **Purpose**: Manages the 5-stage booking state machine and financial splits.
- **Key Functions**:
  - `createBooking(req, res)`: Performs concurrency check (`SELECT ... FOR UPDATE`), calculates 20% platform commission and 80% expert payout, commits booking in status `'requested'`.
  - `getMyBookings(req, res)`: Retrieves booking contracts and aggregates earnings summaries.
  - `acceptBooking` / `rejectBooking` / `completeBooking` / `cancelBooking`: Enforces valid state transitions.
  - `mockPayBooking`: Simulates mock escrow payment gateway.
- **Viva Defense**: *"Transactions are protected using SQL transactions and row-level locks, preventing double-booking race conditions."*

---

## 12. `backend/src/controllers/reviewController.js`
- **Location**: `backend/src/controllers/reviewController.js`
- **Purpose**: Handles verified review submissions.
- **Key Implementation**:
  - Enforces three strict rules:
    1. User must be the newcomer who placed the booking.
    2. Booking status must be `'completed'`.
    3. No prior review exists for this booking ID.
  - In a single atomic transaction: inserts into `reviews`, increments expert `rating_sum` and `rating_count`.
- **Viva Defense**: *"Closed-loop reviews prevent review brigading and fake testimonials."*

---

## 13. `backend/src/controllers/expertController.js`
- **Location**: `backend/src/controllers/expertController.js`
- **Purpose**: Enables experts to manage their profile, services, areas, and availability slots.
- **Key Functions**:
  - `applyForVerification`: Accepts Aadhaar upload, bio, and operational preferences.
  - `updateAvailability`: Overwrites weekly schedule slot matrix.
  - `getExpertById`: Fetches public profile with smoothed trust metrics.
- **Viva Defense**: *"Enforces complete self-service profile management for local guides."*

---

## 14. `app/App.js`
- **Location**: `app/App.js`
- **Purpose**: Root React component for the mobile application.
- **Key Implementation**:
  - Runs `checkAuth()` on startup using `useEffect`.
  - Implements role-based declarative navigation: renders `AuthStack`, `NewcomerTabs`, or `ExpertTabs`.
- **Viva Defense**: *"Acts as the navigation dispatcher based on authenticated session state."*

---

## 15. `app/src/config.js`
- **Location**: `app/src/config.js`
- **Purpose**: Configures network host addresses and encrypted secure storage.
- **Key Implementation**:
  - Uses `Platform.select({ android: '10.0.2.2', ios: 'localhost' })` to route requests correctly from Android emulators to host laptops.
  - Wraps `expo-secure-store` with in-memory fallbacks for token persistence.
- **Viva Defense**: *"Solves mobile emulator network virtualization where 127.0.0.1 refers to the emulator itself rather than the host computer."*

---

## 16. `app/src/api/client.js`
- **Location**: `app/src/api/client.js`
- **Purpose**: Centralized HTTP client wrapper around the Fetch API.
- **Key Implementation**:
  - Injects `Authorization: Bearer <token>` automatically.
  - Catches `401 Unauthorized` responses and cleans up expired tokens from `SecureStore`.
- **Viva Defense**: *"Guarantees uniform API request formatting and centralized session invalidation."*

---

## 17. `app/src/screens/newcomer/HomeScreen.js`
- **Location**: `app/src/screens/newcomer/HomeScreen.js`
- **Purpose**: The main exploration and filter selection screen for newcomers.
- **Key Implementation**:
  - Fetches Bengaluru areas, assistance services, and languages from the backend.
  - Lets users select multiple filter chips and passes them to `ResultsScreen.js`.
- **Viva Defense**: *"Provides an intuitive, touch-friendly interface for hyperlocal filtering."*

---

## 18. `app/src/screens/newcomer/ResultsScreen.js`
- **Location**: `app/src/screens/newcomer/ResultsScreen.js`
- **Purpose**: Renders the ranked list of candidate experts.
- **Key Implementation**:
  - Invokes `GET /api/experts/search` with selected query parameters.
  - Displays `<ExpertCard />` components showing Bayesian ratings and `<ReasonChips />`.
- **Viva Defense**: *"Presents explainable algorithmic recommendations clearly to the user."*

---

## 19. `app/src/screens/newcomer/BookScreen.js`
- **Location**: `app/src/screens/newcomer/BookScreen.js`
- **Purpose**: Scheduling and dispatch screen for booking requests.
- **Key Implementation**:
  - Captures selected service, date, time slot, and context notes.
  - Calls `createBooking(...)` and redirects user to `MyBookingsScreen.js`.
- **Viva Defense**: *"Ensures transparent upfront scheduling and requirements capture."*

---

## 20. `app/src/screens/expert/ExpertRequestsScreen.js`
- **Location**: `app/src/screens/expert/ExpertRequestsScreen.js`
- **Purpose**: Management dashboard for incoming booking requests.
- **Key Implementation**:
  - Calculates real-time earnings summary (total earned, pending payouts).
  - Provides Accept, Reject, and Mark Completed action triggers.
- **Viva Defense**: *"Empowers local residents to review job requests and monitor their earnings transparently."*
