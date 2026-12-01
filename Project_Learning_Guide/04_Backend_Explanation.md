# 04. Backend Architecture, Middleware & API Execution Pipeline

This document explains the entire server-side architecture of the **Bengaluru Newcomer Marketplace** (`backend/`). It details how Node.js and Express process network traffic, how middleware enforces security and roles, and traces 7 critical API transactions from HTTP request to database commit and JSON response.

---

## 1. What Happens When You Start the Backend Server?

When you execute `npm start` or `node server.js`, the following execution sequence occurs:

```
[ 1. Execution Entry Point: server.js ]
Node.js runtime loads backend/server.js into memory.

[ 2. Environment Configuration (dotenv) ]
require('dotenv').config() reads backend/.env and populates process.env with:
  - PORT (5000)
  - JWT_SECRET
  - DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
  - COMMISSION_RATE (0.20)

[ 3. Global Middleware Mounting ]
Express creates the app object and registers global middleware:
  - app.use(cors(...)) -> Enables cross-origin requests from mobile and web clients.
  - app.use(express.json()) -> Buffers incoming HTTP body streams into JavaScript objects (req.body).
  - app.use('/uploads/photos', express.static(...)) -> Exposes uploaded profile images.

[ 4. Modular Route Mounting ]
Express maps URL prefixes to dedicated router modules:
  - app.use('/api/auth', authRoutes)
  - app.use('/api', referenceRoutes)
  - app.use('/api/experts/search', searchRoutes)
  - app.use('/api/experts', expertRoutes)
  - app.use('/api/bookings', bookingRoutes)
  - app.use('/api/reviews', reviewRoutes)
  - app.use('/api/reports', reportRoutes)
  - app.use('/api/admin', adminRoutes)

[ 5. Centralized Error Handler ]
A 4-argument error middleware (err, req, res, next) is registered at the very bottom of the chain.

[ 6. Port Binding & Database Handshake ]
app.listen(PORT, ...) binds to TCP port 5000 and calls testConnection() from pool.js:
  - Attempts MySQL connection pool handshake.
  - If MySQL is absent, automatically initializes local SQLite database (marketplace.db) and seeds initial records.
```

---

## 2. The Node.js Concurrency Model (Why Node.js?)

A frequent question in project vivas is: **"Node.js is single-threaded. How does it handle hundreds of simultaneous users booking experts at the same time?"**

### The Answer to Give Your Examiner:
1. **Single-Threaded Event Loop**: Node.js executes JavaScript on a single thread. It never blocks this thread waiting for long-running operations (like reading from disk or waiting for a SQL query).
2. **Non-Blocking Asynchronous I/O**: When `bookingController.js` calls `await pool.query(...)`, Node.js offloads the network socket operation to the operating system kernel and the C++ thread pool (`libuv`).
3. **Event Loop Continuation**: While the database executes the SQL query, the main thread is completely free to accept and process other incoming HTTP requests.
4. **Callback Queue**: Once the database returns results, an event is placed in the event loop queue, and Node.js resumes execution right after the `await` statement.

---

## 3. The Middleware Chain Explained

Middleware functions execute sequentially before the request reaches your controller logic.

```
Incoming Request
      |
      v
+------------------+
|    cors()        | -> Checks Origin header; sets Access-Control-Allow-Origin
+------------------+
      |
      v
+------------------+
| express.json()   | -> Parses JSON stream; populates req.body
+------------------+
      |
      v
+------------------+
| authenticateToken| -> Validates JWT in Authorization: Bearer <token>; attaches req.user
+------------------+
      |
      v
+------------------+
| requireRole(...) | -> Verifies req.user.role matches permitted roles ('expert'/'admin')
+------------------+
      |
      v
+------------------+
| Controller Func  | -> Executes business logic & database queries
+------------------+
      |
      v
JSON Response to Client (res.status(...).json(...))
```

### Detailed Middleware Source Code

#### A. Authentication Guard (`backend/src/middleware/auth.js`)
```javascript
async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') 
    ? authHeader.split(' ')[1] 
    : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. Token missing.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Verify user still exists in database and is not suspended
    const users = await query('SELECT user_id, name, email, role, status FROM users WHERE user_id = ?', [decoded.user_id]);
    if (!users || users.length === 0) {
      return res.status(401).json({ success: false, message: 'User account no longer exists.' });
    }

    if (users[0].status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Your account has been suspended.' });
    }

    req.user = users[0]; // Attach user to request object
    next(); // Move to the next middleware or controller
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
}
```

#### B. Role Authorization Guard (`backend/src/middleware/roles.js`)
```javascript
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user?.role}' is not authorized.`
      });
    }
    next();
  };
}
```

---

## 4. End-to-End API Traces (7 Core Transactions)

Understanding these 7 traces guarantees you can explain any workflow during your viva.

---

### TRACE 1: User Registration (`POST /api/auth/register`)

```
[ Mobile App ]                                [ Express Server ]                           [ Database ]
     |                                               |                                          |
     |--- 1. POST /api/auth/register --------------->|                                          |
     |    { name, email, phone, password, role }     |--- 2. Validate input fields              |
     |                                               |--- 3. SELECT user_id FROM users... ----->|
     |                                               |<-- Email uniqueness confirmed (0 rows) --|
     |                                               |--- 4. bcrypt.hash(password, 10)          |
     |                                               |--- 5. INSERT INTO users (...) ---------->|
     |                                               |<-- user_id (e.g., 25) returned ----------|
     |                                               |    (If role == 'expert'):                |
     |                                               |--- 6. INSERT INTO experts (user_id) ---->|
     |                                               |<-- expert_id (e.g., 10) returned --------|
     |                                               |--- 7. jwt.sign({ user_id, role })        |
     |<-- 8. 201 Created { token, user } ------------|                                          |
```

1. **Client Action**: Newcomer fills out the registration form in `RegisterScreen.js` and taps "Create Account".
2. **Controller Logic (`authController.js`)**:
   - Validates that `name`, `email`, `phone`, and `password` are present.
   - Checks if email is already taken (`SELECT user_id FROM users WHERE email = ?`). If found, responds with `409 Conflict`.
   - Generates salt and hashes password: `const passwordHash = await bcrypt.hash(password, 10)`.
   - Inserts row into `users` table with status `'active'`.
   - If the chosen role is `'expert'`, immediately creates a linked row in the `experts` table with `verification_status = 'pending'`.
   - Generates signed JWT token via `generateToken(user)`.
3. **Response**: Returns `201 Created` with JWT token and user profile object.

---

### TRACE 2: User Login (`POST /api/auth/login`)

```
[ Mobile App ]                                [ Express Server ]                           [ Database ]
     |                                               |                                          |
     |--- 1. POST /api/auth/login ------------------>|                                          |
     |    { email, password }                        |--- 2. SELECT * FROM users WHERE email -->|
     |                                               |<-- Returns user record with password_hash|
     |                                               |--- 3. Check status !== 'suspended'       |
     |                                               |--- 4. bcrypt.compare(pass, hash)         |
     |                                               |       (If match succeeds):               |
     |                                               |--- 5. jwt.sign(payload, SECRET)          |
     |<-- 6. 200 OK { token, user } -----------------|                                          |
```

1. **Client Action**: User submits email and password in `LoginScreen.js`.
2. **Controller Logic (`authController.js`)**:
   - Queries `users` table for email. If not found $\rightarrow$ `401 Unauthorized`.
   - Checks if `user.status === 'suspended'` $\rightarrow$ `403 Forbidden`.
   - Compares plaintext password against stored hash using `bcrypt.compare(password, user.password_hash)`. If mismatch $\rightarrow$ `401 Unauthorized`.
   - If user is an expert, retrieves linked expert details (`verification_status`, `photo_url`).
   - Issues JWT token valid for 7 days.
3. **Response**: Returns `200 OK` with token. Mobile client stores token in `SecureStore` and updates `currentUser` state.

---

### TRACE 3: Hyperlocal Search & Ranking (`GET /api/experts/search`)

```
Query Parameters: ?area=3&needs=1,2&language=1&slot=Saturday_morning
```

1. **Route**: `GET /api/experts/search` mapped to `searchController.searchExperts`.
2. **Step 1 (SQL Hard Filter)**:
   - Queries verified experts:
     ```sql
     SELECT e.expert_id, e.user_id, e.photo_url, e.occupation, e.intro, 
            e.years_in_city, e.rating_sum, e.rating_count, u.name, u.phone
     FROM experts e
     JOIN users u ON e.user_id = u.user_id
     WHERE e.verification_status = 'verified' AND u.status = 'active';
     ```
3. **Step 2 (Relational Attribute Hydration)**:
   - Queries `expert_services`, `expert_areas`, `expert_languages`, and `availability_slots` for all candidate IDs in parallel.
   - Computes dynamic system-wide average rating $m$ (`SELECT AVG(rating_sum / rating_count) FROM experts...`).
4. **Step 3 (Bayesian Ranking Engine Execution)**:
   - Passes candidates to `rankExperts(candidates, searchRequest, { platformAverage, C: 5 })` in `ranking.js`.
   - Computes Service Coverage ($S$), Area Match ($L$), Smoothed Trust ($T$), Language Match ($G$), Availability Match ($A$).
   - Calculates aggregate score and generates explainability chips.
   - Sorts candidates descending by `finalScore`.
5. **Response**: Returns `200 OK` with JSON array of ranked experts.

---

### TRACE 4: Booking Creation with Conflict Prevention (`POST /api/bookings`)

This endpoint uses an **atomic database transaction with row-level locks** to prevent double-booking:

```javascript
// From backend/src/controllers/bookingController.js
const connection = await pool.getConnection();
await connection.beginTransaction();

// 1. Lock expert row and verify status
const [expertRows] = await connection.query(
  `SELECT e.expert_id, e.verification_status, u.status 
   FROM experts e JOIN users u ON e.user_id = u.user_id 
   WHERE e.expert_id = ? FOR UPDATE`,
  [expert_id]
);

// 2. Concurrency Conflict Check: Ensure expert is not already booked!
const [conflictRows] = await connection.query(
  `SELECT booking_id FROM bookings 
   WHERE expert_id = ? 
     AND booking_date = ? 
     AND time_slot = ? 
     AND status IN ('requested', 'accepted') 
   FOR UPDATE`,
  [expert_id, booking_date, time_slot]
);

if (conflictRows.length > 0) {
  await connection.rollback();
  return res.status(409).json({ message: 'Expert already booked for this slot.' });
}

// 3. Insert booking with 20% platform commission split
const commission = amount * 0.20;
const expertEarning = amount - commission;

await connection.query(
  `INSERT INTO bookings (user_id, expert_id, service_id, booking_date, time_slot, status, amount, commission, expert_earning, notes)
   VALUES (?, ?, ?, ?, ?, 'requested', ?, ?, ?, ?)`,
  [req.user.user_id, expert_id, service_id, booking_date, time_slot, amount, commission, expertEarning, notes]
);

await connection.commit();
connection.release();
```

---

### TRACE 5: Expert Accepts Booking (`PATCH /api/bookings/:id/accept`)

1. **Authorization**: `authenticateToken` extracts `req.user`. Controller verifies `req.user.role === 'expert'`.
2. **Ownership Check**: Verifies that `booking.expert_id` matches the logged-in expert's ID.
3. **State Validation**: Verifies that `booking.status === 'requested'`. You cannot accept a booking that was already cancelled or completed.
4. **Execution**:
   ```sql
   UPDATE bookings SET status = 'accepted' WHERE booking_id = ?;
   ```
5. **Response**: Returns `200 OK` with updated booking status `'accepted'`.

---

### TRACE 6: Service Concluded (`PATCH /api/bookings/:id/complete`)

1. **Authorization**: Only the assigned expert (or platform admin) can call this endpoint.
2. **Precondition**: `booking.status` must be `'accepted'`.
3. **Execution**:
   ```sql
   UPDATE bookings SET status = 'completed' WHERE booking_id = ?;
   ```
4. **Crucial Architectural Effect**: Transitioning the state to `'completed'` **unlocks review submission** for the newcomer.

---

### TRACE 7: Verified Review Submission (`POST /api/reviews/booking/:id`)

This is the cornerstone of platform trust—preventing fake reviews:

```javascript
// From backend/src/controllers/reviewController.js
await connection.beginTransaction();

// 1. Verify booking is completed and user is the original booker
const [bookingRows] = await connection.query(
  'SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE',
  [bookingId]
);
const booking = bookingRows[0];

if (booking.user_id !== req.user.user_id) {
  return res.status(403).json({ message: 'Only the newcomer who booked this service can review it.' });
}

if (booking.status !== 'completed') {
  return res.status(400).json({ message: 'Cannot review an uncompleted service.' });
}

// 2. Prevent duplicate reviews (One review per booking contract)
const [existing] = await connection.query('SELECT review_id FROM reviews WHERE booking_id = ?', [bookingId]);
if (existing.length > 0) {
  return res.status(409).json({ message: 'Booking already reviewed.' });
}

// 3. Insert review
await connection.query(
  'INSERT INTO reviews (booking_id, user_id, expert_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
  [bookingId, req.user.user_id, booking.expert_id, numericRating, comment]
);

// 4. Update expert rating_sum and rating_count atomically in same transaction
await connection.query(
  'UPDATE experts SET rating_sum = rating_sum + ?, rating_count = rating_count + 1 WHERE expert_id = ?',
  [numericRating, booking.expert_id]
);

await connection.commit();
```

---

## 5. Centralized Error Handling & HTTP Status Codes

At the bottom of `backend/server.js`, a centralized error handler catches all unhandled exceptions:

```javascript
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});
```

### Standard Status Codes Used in Our Project:
- `200 OK`: Successful read or update (`GET`, `PATCH`).
- `201 Created`: Resource successfully created (`POST` register, booking, review).
- `400 Bad Request`: Missing mandatory parameters or invalid data types.
- `401 Unauthorized`: Token missing, invalid, or password mismatch.
- `403 Forbidden`: Authenticated user lacks permission (e.g., newcomer trying to access expert endpoints, or account suspended).
- `404 Not Found`: Target resource does not exist.
- `409 Conflict`: Business logic violation (e.g., email already registered, slot already booked, duplicate review).
- `500 Internal Server Error`: Uncaught server exception or database driver failure.
