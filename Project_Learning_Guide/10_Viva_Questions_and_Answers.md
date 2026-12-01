# 10. Comprehensive Project Viva: 65 Questions & Answers

This master viva preparation guide contains **65 technical questions and answers** across 10 categories, tailored specifically to the **Bengaluru Newcomer Marketplace** codebase.

---

## CATEGORY 1: BASIC PROJECT QUESTIONS

### Q1: What is the Bengaluru Newcomer Marketplace?
**Answer**: It is a hyperlocal peer-to-peer (P2P) mobile marketplace connecting newcomers, students, and working professionals moving to Bengaluru with verified local residents ("Local Experts"). It enables newcomers to book trusted local guides for PG/flat lease inspections, transit orientation, language assistance, and local utility guidance.

### Q2: What real-world problem does your project solve?
**Answer**: Relocating to Bengaluru involves rental scams, fake broker listings, high non-refundable deposits, language barriers with Kannada, and transit confusion. Existing apps like NoBroker list properties, but no platform provides an accountable local human companion to guide newcomers during their first 30 days.

### Q3: Why did you focus specifically on Bengaluru instead of Pan-India?
**Answer**: Hyperlocal problems require hyperlocal models. Bengaluru has unique urban dynamics: water supply variations (Cauvery vs. private tankers), language nuances (Kannada, Telugu, Tamil, Hindi, English), distinct tech corridors (Whitefield, Electronic City, Koramangala), and specific transit feeds (Namma Metro + BMTC). Specializing in Bengaluru allows us to build accurate geographic models.

### Q4: Who are the target users?
**Answer**: 
1. **Newcomers**: Incoming college freshers, software engineers, and migrant families.
2. **Local Experts**: Long-term residents, senior college students, and freelancers looking for micro-earning opportunities (₹400–600/hr).

### Q5: What are the main modules in your project?
**Answer**:
1. **Newcomer Module (Mobile App)**: Onboarding, search & filtering, booking management, and verified reviews.
2. **Local Expert Module (Mobile App)**: Profile setup, service catalogue management, weekly availability scheduling, request handling, and earnings tracking.
3. **Admin Module (Web Console)**: KYC document verification, fraud monitoring, platform metrics, and safety reports.

### Q6: How does your project differ from Urban Company or Justdial?
**Answer**: Urban Company provides standard blue-collar utility technicians (plumbers, electricians) with rigid service packages. Justdial provides raw unvetted phone numbers for commercial brokers. Our platform provides vetted, peer-to-peer human guidance with transparent hourly rates and closed-loop, transaction-verified trust scores.

### Q7: What are the key limitations of your current MVP implementation?
**Answer**:
1. Payments use a simulated mock escrow rather than a live payment gateway (like Razorpay).
2. Chat/messaging between newcomers and experts is not yet real-time via WebSockets; it relies on booking request notes.
3. Document verification is managed through administrative review rather than automated Digilocker API integration.

---

## CATEGORY 2: TECHNOLOGY STACK QUESTIONS

### Q8: What is your full technology stack?
**Answer**:
- **Mobile Frontend**: React Native (0.74.5) with Expo SDK 51 and React Navigation 6.
- **Admin Web**: React 18 with Vite 5.2 and Tailwind CSS 3.4.
- **Backend API**: Node.js runtime with Express.js 4.19.
- **Database**: Dual-engine architecture—MySQL 8.0 for production with connection pooling, and SQLite 3 for zero-config local fallback.
- **Security**: JWT (`jsonwebtoken`) and bcrypt password hashing (`bcryptjs`).
- **File Uploads**: Multer disk storage.

### Q9: Why did you choose React Native instead of Flutter or native Android (Kotlin)?
**Answer**: React Native allows building cross-platform native iOS and Android apps using a single JavaScript codebase. Because our backend is also written in JavaScript (Node.js), choosing React Native allowed full-stack code reuse, shared data validation logic, and faster development.

### Q10: Why did you use Vite instead of Create React App (CRA)?
**Answer**: Create React App is deprecated and relies on Webpack, which bundles the entire application before starting the dev server. Vite uses native browser ES Modules (ESM) and esbuild, providing near-instant (<50ms) hot module reloading and significantly faster production builds using Rollup.

### Q11: What is npm?
**Answer**: Node Package Manager (npm) is the default package manager and dependency repository for the Node.js JavaScript runtime, used to install and manage third-party libraries listed in `package.json`.

### Q12: What is the purpose of `package.json` and `package-lock.json`?
**Answer**:
- `package.json`: Contains project metadata, npm scripts (`start`, `dev`, `test`), and lists direct dependencies with semantic version ranges (`^` or `~`).
- `package-lock.json`: Records the exact, deterministic version of every installed dependency and sub-dependency along with cryptographic integrity hashes, ensuring identical builds across different machines.

### Q13: What is Tailwind CSS and why did you use it?
**Answer**: Tailwind CSS is a utility-first CSS framework that allows rapid UI development using composable classes (e.g., `flex items-center justify-between p-4 bg-slate-900`) directly within JSX, eliminating CSS naming conflicts and bloated external stylesheets.

### Q14: What is Git and why is version control important?
**Answer**: Git is a distributed version control system that tracks source code changes over time, facilitates branching and merging, and provides an audit history of who changed which lines of code.

---

## CATEGORY 3: FRONTEND & MOBILE FRAMEWORK QUESTIONS

### Q15: How does React Native render native UI components?
**Answer**: React Native executes our JavaScript code on a background thread (using the Hermes engine). It communicates across an asynchronous bridge or JSI (JavaScript Interface) to instantiate real native platform components—for example, `<View>` renders an `android.view.ViewGroup` on Android and a `UIView` on iOS.

### Q16: What is JSX?
**Answer**: JavaScript XML (JSX) is a syntax extension for JavaScript that allows developers to write HTML/XML-like template structures directly inside JavaScript code. Babel transfiles JSX into `React.createElement()` calls.

### Q17: What is the difference between State and Props in React?
**Answer**:
- **Props**: External inputs passed from parent to child components. Props are immutable (read-only) for the receiving child.
- **State**: Internal data managed privately within a component that can change over time using `useState`. When state changes, React triggers a re-render of that component.

### Q18: What is the React Component Lifecycle?
**Answer**: It represents the stages a component goes through:
1. **Mounting**: Component is created and inserted into the DOM/view hierarchy (`useEffect(() => {}, [])`).
2. **Updating**: Triggered when state or props change (`useEffect(() => {}, [dependency])`).
3. **Unmounting**: Component is removed from the screen (cleanup function returned from `useEffect`).

### Q19: How does routing work in your mobile app?
**Answer**: We use React Navigation 6 with a declarative hierarchy in `app/App.js`:
- If not logged in $\rightarrow$ renders `AuthStack` (NativeStack with Login and Register).
- If authenticated with `role === 'expert'` $\rightarrow$ renders `ExpertTabs` (Bottom Tabs).
- If authenticated with `role === 'user'` $\rightarrow$ renders `NewcomerTabs` (Bottom Tabs wrapping a nested `HomeStack`).

### Q20: Why does your mobile app connect to `http://10.0.2.2:5000` on Android instead of `localhost`?
**Answer**: On Android emulators, `127.0.0.1` (localhost) refers to the virtualized mobile device itself. Google’s Android emulator designates the special IP alias `10.0.2.2` to access the host development computer's loopback interface. In `app/src/config.js`, we use `Platform.select({ android: '10.0.2.2', default: 'localhost' })`.

### Q21: What is `expo-secure-store` and why not use `AsyncStorage`?
**Answer**: `AsyncStorage` stores data unencrypted in plain SQLite/XML files. `expo-secure-store` encrypts values using hardware-backed security: Android KeyStore on Android and Apple Keychain on iOS. We use it to securely persist the sensitive JWT authentication token.

---

## CATEGORY 4: BACKEND & NODE.JS QUESTIONS

### Q22: What is Node.js and how does its Event Loop work?
**Answer**: Node.js is a single-threaded runtime environment built on Chrome's V8 engine. It uses an event-driven, non-blocking I/O model powered by `libuv`. When an asynchronous operation (like a database query) is requested, Node.js offloads it to the OS kernel. When the operation finishes, its callback is placed in the Event Loop queue and executed on the main thread without blocking incoming requests.

### Q23: What is Express.js?
**Answer**: Express is a minimalist web framework for Node.js that provides routing, middleware handling, request parameter parsing, and HTTP response utilities.

### Q24: What is Middleware in Express?
**Answer**: Middleware is a function with the signature `(req, res, next)` that executes during the HTTP request-response cycle. It can inspect or modify request data, terminate the request with an error response, or pass control to the next handler by calling `next()`.

### Q25: What is the difference between `app.use()` and `app.get()`?
**Answer**:
- `app.use()` mounts middleware that runs for all HTTP methods (`GET`, `POST`, etc.) across all matching URL paths.
- `app.get()` registers a route handler that executes only for HTTP `GET` requests matching that specific path.

### Q26: How do you parse JSON request bodies in Express?
**Answer**: Using `app.use(express.json())`. This built-in middleware intercepts incoming request streams with `Content-Type: application/json`, parses the raw bytes into a JavaScript object, and populates `req.body`.

### Q27: What is the purpose of `res.status(201).json(...)`?
**Answer**: Sets the HTTP response status code to `201 Created` (standard for successful resource creation, such as a new user registration or booking) and serializes the JavaScript object into a JSON string sent with `Content-Type: application/json`.

### Q28: How does your backend handle uncaught errors?
**Answer**: Using a centralized error-handling middleware registered at the end of `backend/server.js`:
```javascript
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]:', err);
  res.status(err.status || 500).json({ success: false, message: err.message });
});
```

---

## CATEGORY 5: DATABASE & SQL QUESTIONS

### Q29: Why did you use a Relational SQL database instead of MongoDB (NoSQL)?
**Answer**: Our marketplace depends on transactional integrity and strict relationships:
1. Bookings require ACID transactions with row-level locks to prevent double-booking.
2. Verified reviews require foreign key constraints (`booking_id UNIQUE`) to guarantee that only completed bookings are reviewed once.
3. Financial splits (commission vs. expert payout) require relational referential integrity. Document stores like MongoDB do not naturally enforce cross-collection foreign key constraints.

### Q30: What is your Dual-Engine database architecture?
**Answer**: We engineered an automated database adapter in `backend/src/db/pool.js`:
- It attempts to connect to a production MySQL 8.0 server using `mysql2/promise`.
- If MySQL is offline or credentials fail, it catches `ECONNREFUSED` and automatically switches to embedded SQLite 3 (`marketplace.db`), seeding sample records and executing identical queries without crashing.

### Q31: What is a Primary Key and Foreign Key?
**Answer**:
- **Primary Key**: A column (or set of columns) that uniquely identifies each row in a table (e.g., `user_id` in `users`).
- **Foreign Key**: A column that creates a link between two tables, ensuring the referenced record exists in the parent table (e.g., `expert_id` in `bookings` references `expert_id` in `experts`).

### Q32: What does `ON DELETE RESTRICT` do in your schema?
**Answer**: It prevents deleting a parent record if dependent child records exist. For instance, an expert profile cannot be deleted if active booking records reference that `expert_id`, preventing orphan records.

### Q33: How do you handle many-to-many relationships in your database?
**Answer**: Through associative linking tables with composite primary keys:
- `expert_areas` maps `experts` to `areas` (`PRIMARY KEY (expert_id, area_id)`).
- `expert_languages` maps `experts` to `languages`.
- `expert_services` maps `experts` to `services` with attributes like `price` and `unit`.

### Q34: What is an ACID Transaction?
**Answer**: A set of database operations guaranteed to be:
- **Atomicity**: All operations succeed, or none do (rollback on failure).
- **Consistency**: The database transitions from one valid state to another without violating constraints.
- **Isolation**: Concurrent transactions execute without interfering with one another.
- **Durability**: Once committed, changes survive system crashes.

### Q35: Where are ACID transactions used in your project?
**Answer**:
1. In `bookingController.createBooking`: Validating expert status, checking slot conflicts with `FOR UPDATE`, and inserting the booking.
2. In `reviewController.submitReview`: Inserting the review and incrementing the expert's `rating_sum` and `rating_count` atomically.

### Q36: What does `SELECT ... FOR UPDATE` do?
**Answer**: It acquires an exclusive write lock on the selected database rows until the current transaction commits or rolls back, preventing concurrent transactions from modifying or double-booking those rows.

---

## CATEGORY 6: REST API & ARCHITECTURE QUESTIONS

### Q37: What is an API?
**Answer**: An Application Programming Interface (API) is a formal set of rules and protocols that allows different software applications to communicate and exchange data with each other.

### Q38: What does REST stand for and what are its core principles?
**Answer**: Representational State Transfer. Core principles include:
1. **Client-Server Separation**: UI concerns are decoupled from data persistence.
2. **Statelessness**: Every request contains all information needed to understand and process it.
3. **Cacheability**: Responses define whether they can be cached.
4. **Uniform Interface**: Uses standard HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) on URI resources.

### Q39: What is the difference between `PUT` and `PATCH`?
**Answer**:
- `PUT`: Completely replaces the target resource with the new representation.
- `PATCH`: Applies a partial update to the resource (e.g., `PATCH /api/bookings/:id/accept` updates only the `status` field to `'accepted'`).

### Q40: What are query parameters vs. route parameters?
**Answer**:
- **Route Parameters (`req.params`)**: Part of the URL path used to identify a specific resource, e.g., `/api/bookings/:id` $\rightarrow$ `req.params.id`.
- **Query Parameters (`req.query`)**: Appended after `?` for filtering, sorting, or pagination, e.g., `/api/experts/search?area=3&language=1` $\rightarrow$ `req.query.area`.

### Q41: What is CORS?
**Answer**: Cross-Origin Resource Sharing is an HTTP security header protocol enforced by browsers that prevents scripts on one origin (domain/port) from reading data from another origin unless the server explicitly permits it using headers like `Access-Control-Allow-Origin: *`.

### Q42: What is the difference between HTTP Status Code 401 and 403?
**Answer**:
- `401 Unauthorized`: Authentication is missing or invalid (the server doesn't know who you are).
- `403 Forbidden`: Authentication is valid, but the user does not have permission to access the resource (e.g., a newcomer attempting to access an expert-only endpoint).

### Q43: What is the purpose of the `/api/health` endpoint?
**Answer**: It is a lightweight endpoint that returns server uptime and version, used by load balancers and developers to verify that the backend API is live and listening on its port.

---

## CATEGORY 7: SECURITY & AUTHENTICATION QUESTIONS

### Q44: How does JWT authentication work in your application?
**Answer**:
1. User submits email and password to `POST /api/auth/login`.
2. Server validates credentials against the database.
3. Server signs a token containing `{ user_id, email, role }` with a secret key (`JWT_SECRET`) and a 7-day expiration.
4. Client stores the token securely in `expo-secure-store`.
5. For protected requests, client sends `Authorization: Bearer <token>`.
6. Middleware verifies signature and unpacks the user payload.

### Q45: What are the three parts of a JSON Web Token?
**Answer**:
1. **Header**: Specifies token type (`JWT`) and hashing algorithm (e.g., `HS256`).
2. **Payload**: Contains the claims (e.g., `user_id`, `email`, `role`, `exp`).
3. **Signature**: Cryptographic hash generated by combining base64Url encoded header and payload with the server's private secret key.

### Q46: Why should passwords never be stored in plaintext?
**Answer**: If a database is leaked or accessed by an unauthorized party, all plaintext passwords would be compromised immediately. Storing cryptographic hashes ensures the original passwords remain computationally irrecoverable.

### Q47: How does bcrypt work and what is a "salt"?
**Answer**: Bcrypt is a Blowfish-based adaptive cryptographic hash function. A **salt** is a random string concatenated with the password before hashing. This ensures that two users with the exact same password produce completely different hash strings, neutralizing dictionary and precomputed rainbow table attacks.

### Q48: What is a Man-In-The-Middle (MITM) attack and how do you prevent it?
**Answer**: An attacker intercepts communications between the mobile client and backend server. It is prevented by enforcing TLS/HTTPS encryption, ensuring all payloads and JWT tokens in transit are encrypted.

### Q49: How do you prevent Privilege Escalation in your backend?
**Answer**: By enforcing the `requireRole` middleware on sensitive endpoints. Even if an attacker obtains a valid JWT token for a regular newcomer, the server verifies `req.user.role === 'admin'` before permitting access to verification approval or safety report endpoints.

---

## CATEGORY 8: ALGORITHMS & RANKING QUESTIONS

### Q50: What is the mathematical formula of your expert ranking algorithm?
**Answer**:
$$\text{Score} = 0.40 \cdot S + 0.20 \cdot L + 0.20 \cdot T + 0.10 \cdot G + 0.10 \cdot A$$
- $S$: Service Coverage ($\frac{\text{matched services}}{\text{requested services}}$).
- $L$: Area match ($1.0$ if expert operates in requested area, else $0.0$).
- $T$: Bayesian smoothed trust score rescaled to $[0, 1]$.
- $G$: Language match ($\frac{\text{matched languages}}{\text{requested languages}}$).
- $A$: Availability match ($1.0$ if free on requested slot, else $0.0$).

### Q51: What is Bayesian Smoothing and why did you use it?
**Answer**: In arithmetic average ratings, an expert with a single 5-star review ($5.0$) outranks a veteran expert with 50 reviews averaging $4.85$. Bayesian smoothing pulls sparse ratings toward a platform baseline prior ($m = 4.0$) using pseudo-reviews ($C = 5$):
$$\text{Smoothed Rating} = \frac{C \cdot m + \text{ratingSum}}{C + \text{ratingCount}}$$
This solves the cold-start problem and penalizes fake review spamming.

### Q52: What is the score of a newly registered expert with 0 reviews?
**Answer**: If $\text{ratingCount} = 0$, the formula simplifies to:
$$\text{Smoothed Rating} = \frac{5 \cdot 4.0 + 0}{5 + 0} = \mathbf{4.00}$$
Normalized to $[0, 1]$: $T = \frac{4.0 - 1.0}{4.0} = \mathbf{0.75}$. They enter with a neutral prior rather than zero.

### Q53: How are "Explainability Reason Chips" generated?
**Answer**: During scoring in `ranking.js`, the algorithm inspects component values and appends human-readable strings:
- If $S = 1.0 \rightarrow$ `"Covers all requested needs"`.
- If area matches $\rightarrow$ `"Knows Koramangala"`.
- If language matches $\rightarrow$ `"Speaks Kannada, English"`.
- Rating badge $\rightarrow$ `"4.8 rating (12 reviews)"`.

### Q54: What is Sensitivity Analysis and why is it important?
**Answer**: It evaluates whether small changes to model parameters cause wild fluctuations in outcomes. We perturb each weight by $+/- 10\%$ across 10 trials. The top-3 expert set remains identical across 80%+ of trials, mathematically defending our choice of weights.

### Q55: Is your ranking algorithm supervised machine learning?
**Answer**: No. It is an **explainable multi-attribute utility function with an empirical Bayesian estimator**. In early-stage urban marketplaces with sparse interaction data, machine learning models (like collaborative filtering or neural recommenders) overfit or fail due to lack of training data. Our heuristic model is deterministic, explainable, and robust.

### Q56: What happens if a newcomer does not select any area or language in the search filter?
**Answer**: The formula gracefully defaults missing constraints to $1.0$:
- If no area requested $\rightarrow L = 1.0$.
- If no language requested $\rightarrow G = 1.0$.
The algorithm ranks candidates purely on service coverage, smoothed trust, and availability.

---

## CATEGORY 9: BOOKING LIFECYCLE & CONCURRENCY QUESTIONS

### Q57: What are the 5 states of your booking lifecycle?
**Answer**:
1. `requested`: Created by newcomer, awaiting expert response.
2. `accepted`: Confirmed by expert.
3. `rejected`: Declined by expert.
4. `completed`: Service fulfilled by expert; unlocks review writing.
5. `cancelled`: Cancelled by newcomer before completion.

### Q58: How does your system prevent two newcomers from booking the same expert at the same time?
**Answer**: In `bookingController.createBooking`, inside an ACID transaction, we execute:
```sql
SELECT booking_id FROM bookings 
WHERE expert_id = ? AND booking_date = ? AND time_slot = ? 
  AND status IN ('requested', 'accepted') 
FOR UPDATE;
```
If a conflicting row exists, the transaction rolls back and returns `409 Conflict`.

### Q59: Can a newcomer review an expert without booking them?
**Answer**: No. `reviewController.submitReview` checks:
1. `booking.user_id === req.user.user_id`
2. `booking.status === 'completed'`
3. A `UNIQUE` constraint on `booking_id` in the `reviews` table.
Reviews can only be submitted for completed transactions.

### Q60: How is platform revenue calculated in bookings?
**Answer**: The system applies a 20% platform commission (`COMMISSION_RATE = 0.20`):
- `amount` = e.g., ₹500.00
- `commission` = $500 \times 0.20$ = ₹100.00
- `expert_earning` = $500 - 100$ = ₹400.00

### Q61: What happens if an expert rejects a booking request?
**Answer**: The booking status transitions to `'rejected'`. The calendar slot is immediately released, allowing other newcomers to book that date and time slot.

---

## CATEGORY 10: ADVANCED DEFENSE & EDGE-CASE QUESTIONS

### Q62: What happens if an expert's account is suspended by an administrator?
**Answer**: 
1. `users.status` is updated to `'suspended'`.
2. Active sessions fail on the next API call because `authenticateToken` queries `status` from the database.
3. `searchController.js` excludes suspended users: `WHERE u.status = 'active'`.
4. `bookingController.js` blocks new bookings targeting suspended experts.

### Q63: Why did you not store expert images in the SQL database as BLOBs?
**Answer**: Storing binary images as BLOBs bloats the database size, degrades query cache efficiency, and slows down database backups. The industry standard is to save files to the filesystem or object storage (AWS S3) and store only the relative path/URL in the database column (`photo_url VARCHAR(255)`).

### Q64: How would your application scale to 500,000 active users?
**Answer**:
1. **Database Layer**: Introduce MySQL Read Replicas with an index on `(expert_id, booking_date, time_slot)` and connect via a connection pooler like ProxySQL.
2. **Caching Layer**: Place Redis in front of the database to cache master data (`areas`, `languages`, `services`) with a TTL.
3. **Media Storage**: Move local `/uploads` directory to an Amazon S3 bucket with CloudFront CDN distribution.
4. **Backend Clustering**: Run Node.js across multiple CPU cores using PM2 or Docker containers orchestrated by Kubernetes behind an Nginx reverse proxy.

### Q65: If a user forgets their password, how would you implement password reset?
**Answer**: By generating a cryptographically secure, time-limited reset token (`crypto.randomBytes(32)`), storing its hash in a `password_resets` table with a 15-minute expiration, and emailing a reset link. When the user visits the link, they submit the token along with their new password.

---

### Tips for Viva Success:
1. **Be Confident & Honest**: If asked about an unimplemented feature (like live GPS tracking), acknowledge it clearly as a planned future enhancement rather than claiming it exists.
2. **Anchor to Source Code**: Reference actual files (e.g., *"As implemented in `ranking.js`..."* or *"As handled by `bookingController.js`..."*).
3. **Highlight Security & Architecture**: Emphasize bcrypt password hashing, JWT stateless tokens, and the dual-engine database fallback.
