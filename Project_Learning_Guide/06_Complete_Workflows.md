# 06. Complete User Workflows: Internal Execution & Step-by-Step Logic

This document walks through every major user workflow in the **Bengaluru Newcomer Marketplace**. For each workflow, we explain what happens on the screen, across the network, inside Express controllers, and within the database tables.

---

## WORKFLOW A: Newcomer Registration

```mermaid
sequenceDiagram
    autonumber
    actor User as Newcomer (Mobile App)
    participant UI as RegisterScreen.js
    participant API as Express Router (/api/auth)
    participant Auth as authController.register
    participant DB as SQL Database

    User->>UI: Enters name, email, phone, password; Role = "user"
    UI->>UI: Validates non-empty fields & email regex
    UI->>API: POST /api/auth/register (JSON Payload)
    API->>Auth: Handshake & JSON body parsing
    Auth->>DB: SELECT user_id FROM users WHERE email = ?
    DB-->>Auth: 0 rows found (Email is unique)
    Auth->>Auth: bcrypt.hash(password, 10)
    Auth->>DB: INSERT INTO users (name, email, phone, password_hash, role, status)
    DB-->>Auth: Commit user record; return insertId (user_id)
    Auth->>Auth: jwt.sign({ user_id, email, role }, JWT_SECRET, { expiresIn: '7d' })
    Auth-->>API: 201 Created { success: true, token, user }
    API-->>UI: Deliver JSON Response
    UI->>UI: SecureStore.setItemAsync('user_token', token)
    UI->>User: App.js detects active user -> Mounts NewcomerTabs
```

### Detailed Internal Steps:
1. **User Action**: The newcomer opens `RegisterScreen.js`, enters their details, leaves the role selector on "Newcomer Seeking Help", and taps **Create Account**.
2. **Frontend Validation**: `RegisterScreen.js` verifies that no fields are blank and password length is $\ge 6$ characters.
3. **HTTP Dispatch**: Sends `POST http://10.0.2.2:5000/api/auth/register` with headers `Content-Type: application/json`.
4. **Backend Processing (`authController.js`)**:
   - Executes `SELECT user_id FROM users WHERE email = ?`.
   - If an account with that email already exists, immediately short-circuits and returns `409 Conflict`.
   - Salts and hashes the password with Blowfish rounds: `await bcrypt.hash(password, 10)`.
   - Inserts record into `users` with `role = 'user'` and `status = 'active'`.
   - Calls `generateToken(user)` to sign a JSON Web Token containing `user_id`, `email`, and `role`.
5. **State Transition**: The mobile app stores the token in `expo-secure-store`. The callback `onLoginSuccess(user)` updates `currentUser` state in `App.js`, causing the navigator to instantly render `<NewcomerTabs />`.

---

## WORKFLOW B: Newcomer Login & Token Authentication

```mermaid
sequenceDiagram
    autonumber
    actor User as Newcomer (Mobile App)
    participant UI as LoginScreen.js
    participant API as Express Router (/api/auth)
    participant Auth as authController.login
    participant DB as SQL Database

    User->>UI: Enters email and password
    UI->>API: POST /api/auth/login { email, password }
    API->>Auth: Handshake
    Auth->>DB: SELECT * FROM users WHERE email = ?
    alt User Not Found
        DB-->>Auth: 0 rows
        Auth-->>UI: 401 Unauthorized ("Invalid email or password")
    else User Exists
        DB-->>Auth: Returns user row (including password_hash, status)
        Auth->>Auth: Check status !== 'suspended'
        Auth->>Auth: bcrypt.compare(password, password_hash)
        alt Password Mismatch
            Auth-->>UI: 401 Unauthorized ("Invalid email or password")
        else Password Valid
            Auth->>Auth: jwt.sign(userPayload, JWT_SECRET)
            Auth-->>UI: 200 OK { token, user }
            UI->>UI: SecureStore.setItemAsync('user_token', token)
            UI->>User: Renders Home Screen (Explore)
        end
    end
```

### Key Security Points to Mention in Viva:
- **Constant-Time Comparison / Generic Error**: The response says `"Invalid email or password"` regardless of whether the email was missing or the password was incorrect. This prevents **User Enumeration Attacks** (where attackers probe emails to see who has an account).
- **Suspension Enforcement**: Even if credentials are correct, if `user.status === 'suspended'`, the login is rejected with `403 Forbidden`.

---

## WORKFLOW C: Local Expert Registration & Profile Setup

```mermaid
sequenceDiagram
    autonumber
    actor Expert as Local Expert
    participant App as Mobile App
    participant API as Express Router
    participant ExpCtrl as expertController.js
    participant Up as Multer Middleware
    participant DB as SQL Database
    actor Admin as Admin (Web Console)

    Expert->>App: Registers with role = "expert"
    App->>API: POST /api/auth/register (role: 'expert')
    API->>DB: INSERT INTO users -> INSERT INTO experts (status: 'pending')
    API-->>App: Account created; mounts ExpertTabs

    Expert->>App: Opens Verification Tab; uploads Aadhaar & sets bio, areas, languages
    App->>Up: POST /api/experts/apply (multipart/form-data)
    Up->>Up: Saves photo to uploads/photos/; saves ID doc to uploads/id_docs/
    Up->>ExpCtrl: Passes req.files and parsed fields
    ExpCtrl->>DB: UPDATE experts (occupation, bio, photo_url)
    ExpCtrl->>DB: INSERT INTO verifications (id_doc_url, admin_status: 'pending')
    ExpCtrl->>DB: Replace expert_areas, expert_languages, expert_services
    ExpCtrl-->>App: 201 Created ("Application submitted for review")

    Admin->>API: Admin logs in -> Views pending applications
    Admin->>DB: GET /api/admin/verifications/pending
    Admin->>API: PATCH /api/admin/verifications/:id/status { status: 'verified' }
    API->>DB: UPDATE experts SET verification_status = 'verified'
    Note over Expert,DB: Expert is now live and discoverable in Newcomer Search!
```

---

## WORKFLOW D: Hyperlocal Expert Search & Dynamic Filtering

```mermaid
sequenceDiagram
    autonumber
    actor User as Newcomer
    participant UI as HomeScreen.js / ResultsScreen.js
    participant API as Express (/api/experts/search)
    participant SearchCtrl as searchController.js
    participant Ranker as ranking.js (Algorithm)
    participant DB as SQL Database

    User->>UI: Selects "Koramangala" (area: 3), "PG Inspection" (need: 1), "Kannada" (lang: 1)
    UI->>API: GET /api/experts/search?area=3&needs=1&language=1
    API->>SearchCtrl: Receives query parameters

    SearchCtrl->>DB: 1. SELECT verified & active experts
    DB-->>SearchCtrl: Returns candidate expert rows
    SearchCtrl->>DB: 2. SELECT expert_services, expert_areas, expert_languages, availability_slots
    DB-->>SearchCtrl: Hydrates candidate relational data
    SearchCtrl->>DB: 3. SELECT AVG(rating) FROM active experts (Compute dynamic prior m)
    DB-->>SearchCtrl: Returns baseline platform average (e.g., 4.2)

    SearchCtrl->>Ranker: rankExperts(candidates, searchRequest, { platformAverage, C: 5 })
    loop For each expert candidate
        Ranker->>Ranker: Compute S (Service Coverage), L (Area Match), T (Bayesian Trust), G (Language), A (Availability)
        Ranker->>Ranker: FinalScore = 0.40*S + 0.20*L + 0.20*T + 0.10*G + 0.10*A
        Ranker->>Ranker: Generate human-readable reason chips
    end
    Ranker->>Ranker: Sort candidates descending by FinalScore
    Ranker-->>SearchCtrl: Ranked candidate array
    SearchCtrl-->>UI: 200 OK { count, results }
    UI->>User: Displays ranked Expert Cards with explainability badges
```

---

## WORKFLOW E: The 5-Stage Booking Lifecycle

This is the central transactional engine of the marketplace:

```
        +---------------------------------------------------------+
        |                 STAGE 1: 'requested'                    |
        | Newcomer selects slot & creates booking (amount locked) |
        +---------------------------------------------------------+
                                     |
                    +----------------+----------------+
                    |                                 |
           [ Expert Accepts ]                [ Expert Rejects ]
                    |                                 |
                    v                                 v
        +-----------------------+         +-----------------------+
        |  STAGE 2: 'accepted'  |         |  STAGE 3: 'rejected'  |
        | Slot confirmed on cal |         | Slot released (Term.) |
        +-----------------------+         +-----------------------+
                    |
      +-------------+-------------+
      |                           |
[ Newcomer Cancels ]      [ Service Executed ]
      |                           |
      v                           v
+-----------------------+   +-----------------------------------------+
| STAGE 4: 'cancelled'  |   |          STAGE 5: 'completed'           |
| Slot freed (Terminal) |   | Expert marks done -> Unlocks Reviews &  |
+-----------------------+   | 80% Payout Credited                     |
                            +-----------------------------------------+
                                          |
                                          v
                            +-----------------------------------------+
                            |           VERIFIED REVIEW               |
                            | Newcomer rates 1-5 stars & updates      |
                            | expert's Bayesian reputation            |
                            +-----------------------------------------+
```

### Concurrency Protection During Booking Dispatch:
When two newcomers attempt to book the same expert on the same date and time slot simultaneously:
1. `bookingController.createBooking` wraps the query in `connection.beginTransaction()`.
2. It executes `SELECT booking_id FROM bookings WHERE expert_id = ? AND booking_date = ? AND time_slot = ? AND status IN ('requested', 'accepted') FOR UPDATE`.
3. In MySQL / InnoDB, `FOR UPDATE` places an exclusive write lock on that index range.
4. The first request acquires the lock, finds 0 conflicting rows, inserts the booking, and commits.
5. The second request waits for the lock, reads the newly inserted row, detects the conflict, executes `rollback()`, and returns `409 Conflict` with the message: *"This expert already has a booking requested or confirmed for this slot. Please choose another slot."*

---

## WORKFLOW F: Verified Reviews & Bayesian Rating Recalculation

```mermaid
sequenceDiagram
    autonumber
    actor User as Newcomer
    participant UI as MyBookingsScreen.js
    participant API as Express (/api/reviews/booking/:id)
    participant RevCtrl as reviewController.js
    participant DB as SQL Database

    User->>UI: Taps "Write Review" on completed booking (Rating = 5, Comment = "Great help!")
    UI->>API: POST /api/reviews/booking/14 { rating: 5, comment: "..." }
    API->>RevCtrl: authenticateToken verifies user
    RevCtrl->>DB: BEGIN TRANSACTION
    RevCtrl->>DB: SELECT * FROM bookings WHERE booking_id = 14 FOR UPDATE
    DB-->>RevCtrl: Returns booking row

    RevCtrl->>RevCtrl: Rule 1: booking.user_id === req.user.user_id (Only booker can review)
    RevCtrl->>RevCtrl: Rule 2: booking.status === 'completed' (Service must be finished)
    RevCtrl->>DB: Rule 3: SELECT review_id FROM reviews WHERE booking_id = 14
    DB-->>RevCtrl: 0 rows found (No duplicate review)

    RevCtrl->>DB: INSERT INTO reviews (booking_id, user_id, expert_id, rating, comment)
    RevCtrl->>DB: UPDATE experts SET rating_sum = rating_sum + 5, rating_count = rating_count + 1 WHERE expert_id = ?
    RevCtrl->>DB: COMMIT TRANSACTION
    RevCtrl-->>UI: 201 Created ("Verified review submitted successfully")
    UI->>User: Displays confirmation toast & updates booking card view
```
