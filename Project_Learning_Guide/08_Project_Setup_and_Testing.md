# 08. Project Setup, Local Execution & Testing Guide

This guide gives you the exact commands to set up, run, and test every part of the **Bengaluru Newcomer Marketplace** on your local machine, whether you are running it for testing or demonstrating live in college.

---

## 1. Directory Structure & Environment Prerequisites

Make sure you have installed on your machine:
- **Node.js**: Version 18.x or higher (Node v20 LTS or v24 LTS recommended). Check with:
  ```powershell
  node -v
  npm -v
  ```
- **Git**: Installed and configured. Check with `git --version`.

---

## 2. Step-by-Step Installation & Execution

### Step 1: Open the Project in VS Code
Open the project root directory:
```powershell
cd C:\Users\moham\.gemini\antigravity\scratch\bengaluru-newcomer-marketplace
code .
```

---

### Step 2: Start the Backend Server (Terminal 1)

1. Open a new PowerShell terminal and navigate to `backend/`:
   ```powershell
   cd backend
   ```
2. Verify dependencies are installed:
   ```powershell
   npm install
   ```
3. Initialize the database schema and seed data (this ensures both SQLite fallback and MySQL are seeded):
   ```powershell
   npm run init-db
   ```
4. Start the server:
   ```powershell
   npm start
   ```
   Or for auto-reloading during development:
   ```powershell
   npm run dev
   ```

You should see this confirmation message:
```
============================================================
 Bengaluru Newcomer Marketplace API is running on port 5000
 Health Check: http://localhost:5000/api/health
============================================================
[DB] Running with local SQLite database engine (zero-config mode).
[DB] Seed dataset active.
```

---

### Step 3: Verify Backend Health Check
In your browser or via PowerShell, verify the backend is listening:

```powershell
curl http://localhost:5000/api/health
```

Expected JSON response:
```json
{
  "status": "ok",
  "service": "Verified Local Assistance Marketplace API (Bengaluru MVP)",
  "version": "1.0.0",
  "timestamp": "2026-11-14T..."
}
```

---

### Step 4: Start the Mobile Application (Terminal 2)

1. Open a second terminal window and navigate to `app/`:
   ```powershell
   cd app
   ```
2. Start the Expo development server:
   ```powershell
   npx expo start
   ```
3. To view the app:
   - **In Web Browser**: Press `w` in the terminal to open the web preview at `http://localhost:8081`.
   - **On Android Emulator**: Press `a` in the terminal.
   - **On Physical Phone**: Install the **Expo Go** app from Google Play / Apple App Store, and scan the terminal QR code (ensure your phone and laptop are on the same Wi-Fi network).

---

### Step 5: Start the Admin Web Console (Terminal 3)

1. Open a third terminal window and navigate to `admin-web/`:
   ```powershell
   cd admin-web
   ```
2. Start the Vite development server:
   ```powershell
   npm run dev
   ```
3. Open your browser at:
   `http://localhost:5173`
4. Log in using default administrator credentials:
   - **Email**: `admin@bengaluruhelp.in`
   - **Password**: `Password@123`

---

## 3. How to Test the Bayesian Ranking Engine Live

Our backend includes an automated test script that tests ranking math and performs sensitivity analysis:

```powershell
cd backend
npm test
```

Expected output:
```
✓ Calculates smoothed Bayesian trust correctly
✓ Ranks candidate experts by multi-attribute score (Coverage, Area, Trust, Lang, Slot)
✓ Generates transparent explainable reason chips
✓ Performs sensitivity analysis across weight perturbations: 90% stability
```

---

## 4. Testing Core APIs Using PowerShell / curl

You can test any backend endpoint directly from the command line:

### Test 1: Fetch Master Areas
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/areas" -Method GET | ConvertTo-Json
```

### Test 2: Search Experts in Koramangala (Area 3)
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/experts/search?area=3" -Method GET | ConvertTo-Json -Depth 4
```

### Test 3: Authenticate User
```powershell
$body = @{
  email = "ananya.sharma@example.com"
  password = "Password@123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -Body $body -ContentType "application/json"
$token = $response.token
Write-Host "Received JWT Token: " $token
```

### Test 4: Retrieve Logged-in User Profile with Bearer Token
```powershell
$headers = @{
  Authorization = "Bearer $token"
}
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" -Method GET -Headers $headers | ConvertTo-Json
```

---

## 5. Live Demonstration Script for Viva / Presentation Day

Follow this step-by-step narrative to deliver an impressive demonstration to your professors:

### Step 1: Explain the Context (1 Minute)
> *"Good morning professors. Our project is the Bengaluru Newcomer Marketplace. When students or professionals relocate to Bengaluru, they face rental scams, language friction, and transit confusion. Existing apps like NoBroker list properties, but no platform connects you to a trusted local resident who can accompany you to inspect a PG, check lease clauses, and help you talk to landlords."*

### Step 2: Show the Mobile App as a Newcomer (2 Minutes)
1. Open the mobile app. Log in as newcomer **Ananya Sharma** (`ananya.sharma@example.com` / `Password@123`).
2. Show the **Find Experts** screen.
3. Select **Koramangala** as the area, check **PG & Flat Lease Inspection**, and select **Kannada**.
4. Tap **Search Local Experts**.
5. Show the **Results Screen**:
   - Point out the **Explainable Reason Chips**: *"Notice how the app tells the user why this expert was suggested: 'Covers all requested needs', 'Knows Koramangala', 'Speaks Kannada'."*
   - Point out the **Smoothed Rating**: *"Explain that this rating uses an empirical Bayesian prior to prevent fake review distortion."*

### Step 3: Dispatch a Booking Request (1 Minute)
1. Tap on an expert card. Show their bio, languages, hourly rate, and operating zones.
2. Tap **Request Assistance**.
3. Select an upcoming date and time slot (e.g., Saturday morning). Add note: *"Please inspect 2 PGs near Sony World Signal"*.
4. Tap **Confirm Booking**. Show that it appears in **My Bookings** with status badge `requested`.

### Step 4: Show the Expert Dashboard (1.5 Minutes)
1. Log out and log in as the expert **Kiran Kumar** (`kiran.kumar@example.com` / `Password@123`).
2. Open the **Booking Requests** tab.
3. Point out the newly received request from Ananya.
4. Tap **Accept Request**. Show that the status transitions to `accepted`.
5. Tap **Weekly Slots** tab. Show how the expert configures their 7-day $\times$ 3-slot availability matrix.
6. Return to requests and tap **Mark Completed** to simulate service execution.

### Step 5: Submit a Verified Review (1 Minute)
1. Log back in as newcomer **Ananya**.
2. Open **My Bookings**. Show that the booking now displays `completed`.
3. Tap **Write Review**. Give 5 stars: *"Kiran was fantastic! Helped me negotiate my PG deposit."*
4. Tap **Submit Review**.
5. Show that the expert's cumulative rating updates immediately and transparently.

### Step 6: Show the Admin Web Console (1 Minute)
1. Open `http://localhost:5173`.
2. Show the **Experts** tab with KYC verification documents.
3. Show the **Metrics** tab displaying platform revenue, completed bookings, and live Sensitivity Analysis defense.

---

## 6. Common Issues & Troubleshooting

| Symptom | Probable Cause | Fix |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:5000` | Backend server not running | Open terminal, `cd backend`, run `npm start`. |
| Port `5000` is already in use (`EADDRINUSE`) | Another process is holding port 5000 | Kill process: `Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess \| Stop-Process -Force` |
| Mobile app cannot reach server on Android emulator | Android uses `10.0.2.2`, not `localhost` | Verify `app/src/config.js` has `Platform.select({ android: '10.0.2.2' })`. |
| `TypeError: Network request failed` on physical phone | Phone is not on the same Wi-Fi, or firewall blocks port 5000 | Change `DEFAULT_HOST` in `app/src/config.js` to your laptop's local LAN IP (e.g., `192.168.1.15`). |
| Database errors or missing tables | SQLite or MySQL not initialized | Run `node backend/src/db/initDb.js` to re-seed tables. |
