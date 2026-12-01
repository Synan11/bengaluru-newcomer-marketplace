# 05. Database Architecture, Relational Schema & SQL Deep-Dive

This document provides a comprehensive technical breakdown of the database tier of the **Bengaluru Newcomer Marketplace**. It covers all 13 relational tables, Entity-Relationship (ER) associations, data normalization, key SQL queries, and practical commands to inspect database records during testing or college demonstrations.

---

## 1. Relational Database Overview & Normalization

The database is designed according to **Third Normal Form (3NF)** standards to ensure zero redundancy and maximum referential integrity.

### Dual-Engine Database Architecture
- **Primary Engine**: MySQL 8.0 with InnoDB storage engine (supports row-level locking, foreign key constraints, and ACID transactions).
- **Embedded Fallback Engine**: SQLite 3 (`backend/src/db/marketplace.db`) managed through `sqliteAdapter.js`, ensuring the project runs anywhere without requiring external database installation.

---

## 2. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o| EXPERTS : "1-to-1 extension"
    USERS ||--o{ BOOKINGS : "places"
    USERS ||--o{ REVIEWS : "writes"
    USERS ||--o{ REPORTS : "files / targeted"
    
    EXPERTS ||--o{ EXPERT_AREAS : "operates in"
    AREAS ||--o{ EXPERT_AREAS : "contains"
    
    EXPERTS ||--o{ EXPERT_LANGUAGES : "speaks"
    LANGUAGES ||--o{ EXPERT_LANGUAGES : "spoken by"
    
    EXPERTS ||--o{ EXPERT_SERVICES : "offers"
    SERVICES ||--o{ EXPERT_SERVICES : "categorized in"
    
    EXPERTS ||--o{ AVAILABILITY_SLOTS : "schedules"
    EXPERTS ||--o{ BOOKINGS : "receives"
    EXPERTS ||--o{ REVIEWS : "reviewed in"
    EXPERTS ||--o{ VERIFICATIONS : "submits proof"
    
    BOOKINGS ||--o| REVIEWS : "unlocks (1-to-1)"
    BOOKINGS ||--o{ REPORTS : "associated with"
    
    USERS {
        int user_id PK
        string name
        string email UK
        string phone
        string password_hash
        enum role
        enum status
        timestamp created_at
    }

    EXPERTS {
        int expert_id PK
        int user_id FK
        string photo_url
        string occupation
        text intro
        int years_in_city
        enum verification_status
        decimal rating_sum
        int rating_count
    }

    BOOKINGS {
        int booking_id PK
        int user_id FK
        int expert_id FK
        int service_id FK
        date booking_date
        enum time_slot
        enum status
        enum payment_status
        decimal amount
        decimal commission
        decimal expert_earning
        text notes
    }

    REVIEWS {
        int review_id PK
        int booking_id FK,UK
        int user_id FK
        int expert_id FK
        int rating
        text comment
    }
```

---

## 3. Dissection of All 13 Database Tables

---

### Table 1: `users` (Core Identity Entity)
- **Purpose**: Stores base user credentials, contact information, and role definitions across all platform actors.
- **Columns**:
  - `user_id` (`INT AUTO_INCREMENT PRIMARY KEY`): Unique user identifier.
  - `name` (`VARCHAR(100) NOT NULL`): Full name.
  - `email` (`VARCHAR(150) NOT NULL UNIQUE`): Unique email address used for login.
  - `phone` (`VARCHAR(20) NOT NULL`): Contact phone number.
  - `password_hash` (`VARCHAR(255) NOT NULL`): Blowfish bcrypt hash with salt rounds.
  - `role` (`ENUM('user', 'expert', 'admin') NOT NULL DEFAULT 'user'`): Defines system authorization level.
  - `status` (`ENUM('active', 'suspended') NOT NULL DEFAULT 'active'`): Administrative moderation flag.
  - `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`): Registration timestamp.

---

### Table 2: `areas` (Bengaluru Geographic Master)
- **Purpose**: Master catalogue of Bengaluru neighbourhoods.
- **Columns**:
  - `area_id` (`INT AUTO_INCREMENT PRIMARY KEY`): Unique area identifier.
  - `area_name` (`VARCHAR(100) NOT NULL UNIQUE`): E.g., "Koramangala", "Indiranagar", "HSR Layout", "Whitefield", "Electronic City", "Jayanagar", "Malleshwaram".

---

### Table 3: `languages` (Linguistic Master)
- **Purpose**: Master catalogue of regional and national languages.
- **Columns**:
  - `language_id` (`INT AUTO_INCREMENT PRIMARY KEY`): Unique language ID.
  - `name` (`VARCHAR(50) NOT NULL UNIQUE`): E.g., "Kannada", "English", "Hindi", "Telugu", "Tamil".

---

### Table 4: `experts` (Local Expert Extended Profile)
- **Purpose**: Extends the `users` table for accounts with `role = 'expert'`. Implements a 1-to-1 specialization pattern.
- **Columns**:
  - `expert_id` (`INT AUTO_INCREMENT PRIMARY KEY`): Unique expert profile identifier.
  - `user_id` (`INT NOT NULL UNIQUE`): Foreign key referencing `users(user_id)`.
  - `photo_url` (`VARCHAR(255)`): Path to uploaded profile image.
  - `occupation` (`VARCHAR(100)`): E.g., "Senior Software Engineer", "Final Year Engineering Student".
  - `intro` (`TEXT`): Public biography detailing local experience.
  - `years_in_city` (`INT DEFAULT 1`): Number of years lived in Bengaluru.
  - `verification_status` (`ENUM('pending', 'under_review', 'verified', 'rejected', 'suspended')`): Admin approval state.
  - `rating_sum` (`DECIMAL(10,2) DEFAULT 0.00`): Running cumulative sum of verified star ratings.
  - `rating_count` (`INT DEFAULT 0`): Total number of verified reviews received.

---

### Table 5: `expert_areas` (Many-to-Many Linking Table)
- **Purpose**: Maps which Bengaluru localities an expert knows and operates in.
- **Composite Primary Key**: `(expert_id, area_id)`.
- **Foreign Keys**: References `experts(expert_id)` and `areas(area_id)`.

---

### Table 6: `expert_languages` (Many-to-Many Linking Table)
- **Purpose**: Maps which languages an expert can fluently converse in.
- **Composite Primary Key**: `(expert_id, language_id)`.
- **Foreign Keys**: References `experts(expert_id)` and `languages(language_id)`.

---

### Table 7: `services` (Master Service Catalogue)
- **Purpose**: Standardized catalogue of assistance services offered on the platform.
- **Columns**:
  - `service_id` (`INT AUTO_INCREMENT PRIMARY KEY`): Unique service identifier.
  - `category` (`ENUM('housing_relocation', 'city_exploration', 'transport_guidance', 'government_guidance')`): Core domain.
  - `service_name` (`VARCHAR(150) NOT NULL`): E.g., "PG & Flat Lease Inspection", "Metro & BMTC Route Orientation", "Local Market & Essential Amenities Orientation".
  - `description` (`TEXT`): Detailed scope of service.

---

### Table 8: `expert_services` (Many-to-Many Linking Table with Attributes)
- **Purpose**: Links an expert to the services they provide, storing customized pricing.
- **Composite Primary Key**: `(expert_id, service_id)`.
- **Attributes**:
  - `price` (`DECIMAL(10,2) NOT NULL`): Custom fee (e.g., 500.00).
  - `unit` (`ENUM('per_hour', 'per_visit') DEFAULT 'per_hour'`).

---

### Table 9: `availability_slots` (Weekly Calendar Schedule)
- **Purpose**: Stores an expert's recurring weekly availability.
- **Columns**:
  - `slot_id` (`INT AUTO_INCREMENT PRIMARY KEY`).
  - `expert_id` (`INT NOT NULL`): Foreign key to `experts(expert_id)`.
  - `weekday` (`ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')`).
  - `time_slot` (`ENUM('morning', 'afternoon', 'evening')`).
  - **Unique Constraint**: `UNIQUE KEY uq_expert_slot (expert_id, weekday, time_slot)` prevents duplicate slot entries.

---

### Table 10: `bookings` (Transactional Contract Table)
- **Purpose**: Tracks every service engagement between a newcomer and an expert.
- **Columns**:
  - `booking_id` (`INT AUTO_INCREMENT PRIMARY KEY`).
  - `user_id` (`INT NOT NULL`): Foreign key to the newcomer in `users(user_id)`.
  - `expert_id` (`INT NOT NULL`): Foreign key to the guide in `experts(expert_id)`.
  - `service_id` (`INT NOT NULL`): Foreign key to `services(service_id)`.
  - `booking_date` (`DATE NOT NULL`): Scheduled service date (e.g., `2026-11-20`).
  - `time_slot` (`ENUM('morning', 'afternoon', 'evening') NOT NULL`).
  - `status` (`ENUM('requested', 'accepted', 'rejected', 'completed', 'cancelled') DEFAULT 'requested'`).
  - `payment_status` (`ENUM('unpaid', 'paid') DEFAULT 'unpaid'`).
  - `amount` (`DECIMAL(10,2)`): Total transaction value.
  - `commission` (`DECIMAL(10,2)`): 20% platform revenue cut.
  - `expert_earning` (`DECIMAL(10,2)`): 80% net payout to the expert.
  - `notes` (`TEXT`): Newcomer's instructions.
  - `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`).

---

### Table 11: `reviews` (Verified Closed-Loop Feedback)
- **Purpose**: Stores rating and qualitative feedback.
- **Columns**:
  - `review_id` (`INT AUTO_INCREMENT PRIMARY KEY`).
  - `booking_id` (`INT NOT NULL UNIQUE`): Foreign key referencing `bookings(booking_id)`. **The UNIQUE constraint guarantees mathematically that a booking can only be reviewed once!**
  - `user_id` (`INT NOT NULL`): Newcomer author.
  - `expert_id` (`INT NOT NULL`): Target expert.
  - `rating` (`INT NOT NULL CHECK (rating BETWEEN 1 AND 5)`): Star rating.
  - `comment` (`TEXT`): Text review.
  - `is_hidden` (`BOOLEAN DEFAULT FALSE`): Administrative moderation flag.

---

### Table 12: `verifications` (KYC Document Audit Trail)
- **Purpose**: Audits identity document submissions and admin reviews.
- **Columns**:
  - `verification_id` (`INT AUTO_INCREMENT PRIMARY KEY`).
  - `expert_id` (`INT NOT NULL`): Target expert.
  - `admin_id` (`INT NULL`): Administrator who reviewed the application.
  - `id_doc_url` (`VARCHAR(255) NOT NULL`): Private path to Aadhaar/College ID document.
  - `admin_status` (`ENUM('pending', 'under_review', 'verified', 'rejected', 'suspended')`).
  - `remarks` (`TEXT`): Admin notes.

---

### Table 13: `reports` (Safety & Incident Reporting)
- **Purpose**: Allows users to flag misconduct or safety violations.
- **Columns**:
  - `report_id` (`INT AUTO_INCREMENT PRIMARY KEY`).
  - `reporter_id` (`INT NOT NULL`): User who filed the report.
  - `reported_user_id` (`INT NOT NULL`): Target user.
  - `booking_id` (`INT NULL`): Contextual booking reference.
  - `reason` (`TEXT NOT NULL`).
  - `status` (`ENUM('open', 'investigating', 'resolved', 'dismissed') DEFAULT 'open'`).

---

## 4. Key SQL Queries Used in the Project

---

### Query 1: Expert Search Filter & Relational Join
Used in `searchController.js` to find active verified experts matching a category:

```sql
SELECT e.expert_id, e.user_id, e.photo_url, e.occupation, e.intro, 
       e.years_in_city, e.rating_sum, e.rating_count,
       u.name, u.email, u.phone
FROM experts e
JOIN users u ON e.user_id = u.user_id
WHERE e.verification_status = 'verified' 
  AND u.status = 'active'
  AND e.expert_id IN (
      SELECT es.expert_id FROM expert_services es
      JOIN services s ON es.service_id = s.service_id
      WHERE s.category = 'housing_relocation'
  );
```

---

### Query 2: Concurrency Conflict Check (Row Locking)
Used in `bookingController.js` to prevent double booking:

```sql
SELECT booking_id FROM bookings 
WHERE expert_id = ? 
  AND booking_date = ? 
  AND time_slot = ? 
  AND status IN ('requested', 'accepted') 
FOR UPDATE;
```

---

### Query 3: Atomic Review Insert & Cumulative Rating Update
Executed within an ACID transaction in `reviewController.js`:

```sql
-- Step A: Insert review
INSERT INTO reviews (booking_id, user_id, expert_id, rating, comment)
VALUES (14, 5, 2, 5, 'Exceptional help in Koramangala! Verified all rental clauses.');

-- Step B: Increment cumulative sum and review count atomically
UPDATE experts 
SET rating_sum = rating_sum + 5, 
    rating_count = rating_count + 1 
WHERE expert_id = 2;
```

---

### Query 4: Expert Earnings Financial Summary
Used in `bookingController.getMyBookings` to calculate payout metrics:

```sql
SELECT 
    SUM(CASE WHEN status = 'completed' THEN expert_earning ELSE 0 END) AS total_earned,
    SUM(CASE WHEN status = 'accepted' THEN expert_earning ELSE 0 END) AS pending_payout,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed_jobs_count
FROM bookings
WHERE expert_id = ?;
```

---

## 5. How to Inspect Database Records Independently

You can inspect and verify newly created records using simple PowerShell commands without opening external GUI tools:

### Method A: Query SQLite Database via PowerShell
Run this command from your terminal:

```powershell
node -e "
const db = require('./backend/src/db/sqliteAdapter');
async function test() {
  const users = await db.querySqlite('SELECT user_id, name, email, role FROM users');
  console.table(users);
  const bookings = await db.querySqlite('SELECT booking_id, user_id, expert_id, status, amount FROM bookings');
  console.table(bookings);
}
test();
"
```

### Method B: Verify Database Table Counts
```powershell
node -e "
const db = require('./backend/src/db/sqliteAdapter');
async function count() {
  const tables = ['users', 'experts', 'services', 'areas', 'bookings', 'reviews'];
  for (const t of tables) {
    const res = await db.querySqlite('SELECT COUNT(*) as count FROM ' + t);
    console.log(t + ' count:', res[0].count);
  }
}
count();
"
```
