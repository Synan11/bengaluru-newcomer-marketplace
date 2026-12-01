# Verified Local Assistance Marketplace for City Newcomers (Bengaluru MVP)

Mobile-first peer-to-peer assistance platform where newcomers (students, relocating professionals, families) book identity-verified Bengaluru residents for housing due-diligence, commute route trials, government civic guidance, and neighborhood discovery.

---

## 🏛️ System Architecture

- **Backend API (`backend/`)**: Node.js, Express, MySQL2, JWT authentication, bcrypt, multer, transaction concurrency control, Bayesian trust rating algorithm.
- **Admin Web Console (`admin-web/`)**: React 18, Vite, Tailwind CSS dashboard for identity document inspection, safety investigations, commission tracking, and live Viva sensitivity analysis.
- **Mobile Client (`app/`)**: React Native (Expo) supporting dual role-based tab navigation (Newcomer Experience & Expert Experience).

---

## 🚀 Quick Start Guide

### 1. Start Backend API
```bash
cd backend
npm install
npm start
```
*API runs at `http://localhost:5000`*.
- **Database**: Out of the box, the server loads a pre-seeded zero-config database containing 25 Bengaluru areas, 8 languages, 11 services, 6 verified & benchmark experts, bookings and reviews.
- **Using MySQL 8.0/9.6 directly**: Put your root password into `backend/.env` (`DB_PASSWORD=your_password`) and run:
  ```bash
  npm run init-db
  ```

### 2. Run Algorithm Unit Tests
Verifies the exact Section 7 worked example (Expert A, B, C scores and sensitivity stability):
```bash
cd backend
npm test
```

### 3. Start Admin Web Console
```bash
cd admin-web
npm install
npm run dev
```
*Access in browser at `http://localhost:3000`*.
- **Admin Credentials**: `admin@bengaluruhelp.in` / `Password@123`
- Inspect pending applicant ID documents, approve/reject/suspend experts, resolve abuse reports, view 20% platform commission, and run live algorithm sensitivity checks.

### 4. Start Mobile App (Expo)
```bash
cd app
npm install
npx expo start
```
- Scan QR code with **Expo Go** on Android/iOS, or press `a` for Android emulator, or `w` for Web preview.
- **Pre-seeded Accounts for instant demo**:
  - **Newcomer**: `rohit.student@gmail.com` / `Password@123`
  - **Established Expert (4.8 rating)**: `kavitha.relocation@gmail.com` / `Password@123`
  - **New Expert (5.0 rating)**: `rahul.studenthelp@gmail.com` / `Password@123`

---

## 📐 Matching & Trust Algorithm (Section 7)

$$\text{Score} = 0.40 \cdot S + 0.20 \cdot L + 0.20 \cdot T + 0.10 \cdot G + 0.10 \cdot A$$

| Factor | Name | Weight | Calculation |
| :--- | :--- | :--- | :--- |
| **S** | Service Coverage | 0.40 | $\frac{\text{needs offered by expert}}{\text{needs selected by user}}$ (Set coverage prevents penalizing versatile experts) |
| **L** | Area Coverage | 0.20 | 1 if expert knows requested area, else 0 |
| **T** | Trust Score | 0.20 | Bayesian smoothed rating rescaled to 0..1 |
| **G** | Language Match | 0.10 | $\frac{\text{matching languages}}{\text{requested languages}}$ |
| **A** | Availability | 0.10 | 1 if free at requested weekday & slot, else 0 |

### Bayesian Smoothing (Ma et al.)
$$\text{Smoothed Rating} = \frac{C \cdot m + \sum \text{ratings}}{C + n}, \quad T = \frac{\text{Smoothed Rating} - 1}{4}$$
- $C = 5$ (prior strength)
- $m = 4.0$ (platform baseline)
- Protects established experts from being outranked by a brand-new expert with a single 5.0 review.

---

## 💼 Business Model & Commission Split
- Every booking calculates a 20% platform commission and 80% expert earning:
  - $\text{Commission} = \text{Amount} \times 0.20$
  - $\text{Expert Earning} = \text{Amount} - \text{Commission}$
- Mock Payment Gateway in mobile app marks booking paid and dispatches receipt details.

---

## 🤖 Bengaluru AI Newcomer Assistant & Tool-Calling Architecture

The platform features an autonomous AI Agent that helps newcomers settle into Bengaluru by answering natural-language queries, searching real database records, explaining algorithm recommendation scores, constructing phased settlement roadmaps, and drafting bookings.

### 🧠 Agent Capabilities & Backend Tools
The LLM dynamically selects and invokes backend tools against the real database:

1. **`search_experts(needs, area, language, day, slot, category)`**:
   - Queries verified Bengaluru experts and runs the platform's multi-factor Bayesian ranking formula.
   - Generates human-readable Reason Chips and explains *why* each expert was matched.
2. **`get_expert_details(expert_id, name)`**:
   - Fetches full profile, pricing per visit/hour, areas, languages, and verified reviews.
3. **`check_availability(expert_id, booking_date, weekday, time_slot)`**:
   - Verifies recurring weekly slots and queries the `bookings` table for slot collision prevention.
4. **`get_settlement_plan(user_type, target_area, language)`**:
   - Generates an actionable 4-phase newcomer roadmap (Housing Due-Diligence, Route Trials, Neighborhood Essentials, Civic Setup) and attaches matched experts for each phase.
5. **`initiate_booking_draft(expert_id, service_id, booking_date, time_slot, notes)`**:
   - Computes fee and 20% platform commission, preparing a draft booking.
   - **Enforces Safety Rule**: Never creates a booking without explicit user confirmation.

### ⚙️ AI Configuration & Zero-Config Execution
- **Google Gemini (Live Function Calling)**:
  - Add your API key to `backend/.env`:
    ```bash
    GEMINI_API_KEY=your_gemini_api_key_here
    GEMINI_MODEL=gemini-2.0-flash
    ```
- **Zero-Config Local Fallback Engine**:
  - If no external API key is provided, the backend seamlessly falls back to its built-in local tool-calling engine, executing the exact same backend tools and ranking formulas against the database.
- **Frontend Security**: API keys are strictly kept on the backend in environment variables and are never exposed to the frontend.

---

## 🛡️ Trust & Safety Rules
1. **One review per booking**: `reviews.booking_id` is unique.
2. **Review eligibility**: Review accepted only when booking status is `completed` and user is the actual customer.
3. **No double booking**: Concurrency check validates slot availability (`SELECT ... FOR UPDATE`).
4. **Never delete records**: `ON DELETE RESTRICT` on foreign keys; suspension mechanism disables bad actors without breaking audit records.
