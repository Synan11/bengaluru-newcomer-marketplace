# 01. Complete Project Overview: Bengaluru Newcomer Marketplace

---

## 1. What is the Bengaluru Newcomer Marketplace?

The **Bengaluru Newcomer Marketplace** is a hyperlocal peer-to-peer (P2P) mobile platform designed to bridge the urban orientation and settlement gap for individuals relocating to Bengaluru (Bangalore). It directly connects **Newcomers** (incoming college students, early-career software engineers, migrant families, and corporate professionals) with verified **Local Experts** (long-term residents, senior college students, and knowledgeable Bengaluru citizens) for personalized, on-ground, and location-specific assistance.

Instead of browsing through impersonal search results or dealing with commercial real-estate broker syndicates, a newcomer can hire an experienced local resident by the hour or by the visit to help them:
- Inspect PGs (Paying Guest accommodations) and apartments in specific neighbourhoods.
- Verify lease agreements and check for hidden landlord clauses.
- Navigate transit corridors (Namma Metro feeds, BMTC Vayu Vajra / bus routes, auto-rickshaw fare norms).
- Bridge language barriers during municipal registrations, police verification, or local utility setups.
- Discover authentic local amenities (tiffin services, healthcare centers, libraries, co-working spaces).

---

## 2. What Real-World Problem Does It Solve?

Bengaluru is India's technology and startup capital, welcoming over 300,000 new migrants annually. Despite high digital literacy and the presence of generic classifieds or delivery apps, the initial 30 to 60 days of relocation remain frustrating, costly, and anxiety-inducing due to four systemic problems:

### Problem 1: Asymmetric Rental & Housing Information
- **The Issue**: Commercial real-estate apps are filled with broker listings featuring recycled stock photos, misleading descriptions, and non-negotiable 10-month advance security deposits.
- **The Consequence**: Newcomers frequently fall victim to rental scams, advance deposit forfeiture, or move into water-stressed areas without knowing about local Cauvery vs. private tanker water supply issues.

### Problem 2: Linguistic and Cultural Friction
- **The Issue**: Many newcomers do not speak Kannada. While English is spoken in tech parks, navigating daily interactions with auto drivers, local shopkeepers, domestic help, and local government offices (Bescom, BWSSB) requires local linguistic rapport.
- **The Consequence**: Migrants face higher rates, misunderstandings, and feelings of social alienation.

### Problem 3: Fragmented Public Utilities & Transit Knowledge
- **The Issue**: Bengaluru's urban layout comprises historic settlements (Pete areas, Malleshwaram, Basavanagudi) juxtaposed with high-density IT corridors (Whitefield, Outer Ring Road, Electronic City, Bellandur).
- **The Consequence**: Commutes can take hours if transit routes are chosen blindly. A newcomer cannot easily tell whether an apartment 3 km from their office is a 10-minute walk or a 60-minute gridlock commute across silk-board junction.

### Problem 4: Absence of Accountable Human Guidance
- **The Issue**: Existing platforms either offer anonymous forums (Reddit, Facebook groups) where advice is unvetted, or enterprise services (packers and movers, broker agencies) that are expensive and profit-driven.
- **The Consequence**: There is no platform where a newcomer can book a trusted human companion for 2 hours to help them settle into their specific street.

---

## 3. Why Did We Choose This Project? (Motivation & Societal Impact)

As Computer Science Engineering students living and studying in Bengaluru, we observed our own classmates, juniors, and newly placed colleagues struggle every academic semester with the exact same relocation challenges.

### Academic Motivation
1. **Practical Multi-Tier Engineering**: The project is not just a basic CRUD application. It incorporates:
   - A multi-attribute matching and ranking engine with **Bayesian smoothing**.
   - An asynchronous **5-stage finite-state machine** for booking management.
   - Closed-loop, transaction-verified trust and review mechanics.
   - Dual-engine relational database persistence (SQLite zero-config + MySQL production pool).
   - Role-based cross-platform mobile architecture (React Native / Expo) and an administrative web console.
2. **Societal Value**: It creates micro-earning opportunities for college seniors and local citizens while lowering settlement anxiety for incoming students.
3. **Hyperlocal Data Specialization**: Unlike Pan-India apps that treat every city the same, our system is explicitly designed around Bengaluru’s unique areas (Koramangala, Indiranagar, HSR Layout, Whitefield, Electronic City, Jayanagar, Malleshwaram) and regional languages (Kannada, English, Hindi, Telugu, Tamil).

---

## 4. Who Are the Target Users?

Our platform operates on a two-sided collaborative marketplace model:

```
+-----------------------------------+        +-----------------------------------+
|             NEWCOMERS             |        |           LOCAL EXPERTS           |
+-----------------------------------+        +-----------------------------------+
| - Incoming college students       |        | - Senior college students         |
| - Graduate engineering trainees   |        | - Lifelong Bengaluru residents    |
| - Newly relocated IT staff        |  <---> | - Freelance relocation fixers     |
| - Migrant couples and families    |        | - Homemakers & retired citizens   |
| - Non-Kannada speaking migrants   |        | - Techies wanting weekend gigs    |
+-----------------------------------+        +-----------------------------------+
```

### Primary User Personas

| Persona | Needs & Goals | Pain Points |
|---|---|---|
| **Priya (Engineering Fresher, 21)** | Needs a safe PG near Electronic City; speaks Hindi & English; needs help checking water supply and food quality. | Terrified of broker scams; doesn't know local bus routes; family is anxious back home. |
| **Rahul (Software Developer, 26)** | Relocating from Delhi to Koramangala; needs 1BHK apartment lease vetting and language help with Bescom utility name transfer. | High office workload; cannot spend weeks physically wandering across lanes. |
| **Kiran (Local Expert, Final Year CSE, 22)** | Has lived in Bengaluru for 10 years; fluent in Kannada, English, Hindi; knows every lane in HSR Layout and BTM. | Wants to earn extra pocket money on weekends (₹400-600/hr) by helping juniors. |
| **Mrs. Lakshmi (Local Expert, Resident, 48)** | 30-year resident of Malleshwaram; expert in local market rates, domestic help hiring, and regional etiquette. | Wants productive part-time engagement helping new families settle in North Bengaluru. |

---

## 5. Main Modules of the Project

The system is partitioned into three core software modules:

```
                      +------------------------------------------+
                      |     BENGALURU NEWCOMER MARKETPLACE       |
                      +------------------------------------------+
                                           |
         +---------------------------------+---------------------------------+
         |                                 |                                 |
         v                                 v                                 v
+------------------+             +-------------------+             +-------------------+
|  NEWCOMER MODULE |             |   EXPERT MODULE   |             |   ADMIN MODULE    |
|  (Mobile App)    |             |   (Mobile App)    |             |   (Web Console)   |
+------------------+             +-------------------+             +-------------------+
| - Registration   |             | - Registration    |             | - Expert ID Vetting
| - Hyperlocal     |             | - Profile Setup   |             | - Fraud Review    |
|   Search         |             | - Service Listing |             | - Safety Reports  |
| - Bayesian Rank  |             | - Slot Scheduling |             | - GMV & Metrics   |
| - Booking Engine |             | - Request Accept/ |             | - Sensitivity     |
| - Closed Reviews |             |   Reject          |             |   Analysis Defense|
+------------------+             +-------------------+             +-------------------+
```

### Module A: Newcomer Module (Mobile App)
- **Registration & Authentication**: Mobile number, email, and salted bcrypt password validation.
- **Hyperlocal Discovery**: Filtering by neighbourhood (area), service category, and language.
- **Explainable Ranking**: Experts ranked with transparent reason chips ("Covers all 2 needs", "Knows HSR Layout", "Speaks Kannada").
- **Booking Dispatch**: Select date, time slot (morning/afternoon/evening), and custom requirements.
- **Booking Management**: Track real-time status (`requested`, `accepted`, `rejected`, `completed`, `cancelled`).
- **Verified Review Loop**: Rate 1-5 stars and write feedback *only after* service completion.

### Module B: Local Expert Module (Mobile App)
- **Expert Onboarding**: Register account with role `expert`.
- **Profile & Credential Submission**: Fill years of city residency, bio, occupation, upload photo, and submit Government ID (Aadhaar / College ID) for verification.
- **Service & Area Configuration**: Select offered services (e.g., Housing Assistance, Transit Guidance) with custom hourly rates, operational areas, and spoken languages.
- **Weekly Availability Slot Matrix**: Define free calendar slots across 7 days $\times$ 3 daily intervals (morning, afternoon, evening).
- **Request Coordination**: Accept or reject newcomer requests with automatic conflict prevention.
- **Earnings & Reputation Tracker**: View earned payouts (80% net after 20% platform commission) and Bayesian rating metrics.

### Module C: Platform Administration Module (Web Console)
- **Identity Document Verification**: Review submitted Aadhaar/College ID documents; verify or reject expert applications.
- **Safety & Dispute Resolution**: Inspect incident reports lodged by newcomers or experts, suspend offending accounts.
- **System Telemetry & Platform Analytics**: Real-time Gross Merchandise Value (GMV), net revenue, total completed bookings, active user counts.
- **Algorithm Sensitivity Defense**: Run live perturbation tests (+/- 10% weight alterations) to demonstrate ranking stability during college vivas.

*(Note: For the BCS586 Synopsis document, college guidelines required focusing exclusively on Modules A & B. In the actual codebase, Module C is implemented as a clean React/Vite admin dashboard).*

---

## 6. What Makes This Project Useful & Different?

| Feature | Existing Classifieds (Justdial / Sulekha) | Real Estate Apps (NoBroker / MagicBricks) | Gig Apps (Urban Company) | Bengaluru Newcomer Marketplace |
|---|---|---|---|---|
| **Core Entity** | Business Listings | Rental Properties | Plumbers / Cleaners | **Knowledgeable Local Human Guide** |
| **Local Nuance** | None (Generic Ads) | Property specs only | Service delivery only | **Water supply, commute safety, language, lease checks** |
| **Trust Model** | Anonymous unverified reviews | Landlord-driven | Company certified | **Bayesian smoothed rating + ID verified + closed-loop booking** |
| **Pricing** | Hidden / Commission | Brokerage / Subscription | Fixed package rates | **Transparent hourly/per-visit peer fee (e.g., ₹400-600/hr)** |
| **Language Help** | No | No | No | **Explicit language filtering (Kannada, Telugu, Tamil, Hindi)** |

---

## 7. End-to-End High-Level Project Workflow

Here is how the platform operates from the user's perspective:

```
[ STEP 1: ONBOARDING ]
Newcomer registers via Mobile App -> JWT generated -> Stored in secure phone storage.
Local Expert registers -> Uploads ID proof & photo -> Admin verifies expert profile.

[ STEP 2: DISCOVERY & MATCHING ]
Newcomer opens "Find Experts" tab -> Selects:
  - Locality: "Koramangala"
  - Service: "PG & Flat Lease Inspection"
  - Language: "Kannada + English"
  - Schedule: "Saturday morning"
Backend executes SQL filter -> Fetches candidates -> Evaluates Bayesian Ranking Algorithm.
Newcomer sees sorted results with explainable badges ("Covers all needs", "Free Saturday morning").

[ STEP 3: BOOKING REQUEST ]
Newcomer taps "Request Assistance" -> Picks date & slot -> Adds notes -> Dispatches booking.
Backend verifies expert is verified and has no conflicting booking for that slot.
Booking created in database with status 'requested'.

[ STEP 4: EXPERT DECISION ]
Expert opens "Booking Requests" tab -> Sees incoming request with notes and earning payout.
Expert taps "Accept" -> Status transitions to 'accepted'.

[ STEP 5: SERVICE FULFILLMENT ]
Expert meets newcomer on Saturday morning in Koramangala, assists with PG visit and lease questions.
Expert taps "Mark Completed" -> Booking status transitions to 'completed'.

[ STEP 6: VERIFIED REVIEW ]
Newcomer opens "My Bookings" -> Completed booking now displays "Write Review" button.
Newcomer rates 5 stars and writes: "Helped me avoid a fake PG deposit! Fluent in Kannada."
Backend verifies booking is completed -> Inserts review -> Atomically updates expert's Bayesian rating.
```
