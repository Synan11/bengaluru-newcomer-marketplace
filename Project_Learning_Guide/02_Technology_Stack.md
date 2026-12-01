# 02. Technology Stack: Deep-Dive & Source Code Mapping

This guide breaks down every single technology, library, and tool actually used in the **Bengaluru Newcomer Marketplace** codebase.

For every technology, we explain:
1. **What is it?**
2. **Why did we use it?**
3. **What problem does it solve?**
4. **How does it work?**
5. **Where exactly is it used in our project?**
6. **Real source code example from our project.**
7. **What happens if we remove it?**

---

## Architecture Overview of Tech Stack

```
+-----------------------------------------------------------------------------------------+
|                                    CLIENT TIER                                          |
|                                                                                         |
|   +------------------------------------+    +---------------------------------------+   |
|   |        MOBILE APP (app/)           |    |         ADMIN WEB (admin-web/)        |   |
|   |  - React Native 0.74.5             |    |  - React 18.3.1                       |   |
|   |  - Expo SDK 51                     |    |  - Vite 5.2.11                        |   |
|   |  - React Navigation 6 (Stack/Tabs) |    |  - Tailwind CSS 3.4.3                 |   |
|   |  - Expo SecureStore                |    |  - Lucide React Icons                 |   |
|   +-----------------+------------------+    +-------------------+-------------------+   |
|                     |                                           |                       |
|                     +---------------------+---------------------+                       |
|                                           | REST API over HTTP/JSON                     |
+-------------------------------------------|---------------------------------------------+
|                                           v                                             |
|                                    BACKEND TIER (backend/)                              |
|   +---------------------------------------------------------------------------------+   |
|   |  Node.js (v18+ / v24 LTS Runtime) + Express.js 4.19.2                           |   |
|   |  - Middleware: CORS, express.json(), Multer (File Uploads), JWT Auth, Roles     |   |
|   |  - Security: bcryptjs (10 salt rounds), jsonwebtoken (7d expiry)                |   |
|   |  - Routing & Controllers: auth, experts, search, bookings, reviews, reports     |   |
|   |  - Algorithm Service: Explainable Bayesian Ranking (ranking.js)                 |   |
|   +---------------------------------------+-----------------------------------------+   |
+-------------------------------------------|---------------------------------------------+
|                                           v                                             |
|                                    DATA TIER                                            |
|   +---------------------------------------------------------------------------------+   |
|   |  Dual-Engine Relational Storage (pool.js + sqliteAdapter.js)                    |   |
|   |  - PRIMARY: MySQL 8.0 (mysql2/promise with connection pool & transactions)      |   |
|   |  - AUTOMATIC FALLBACK: SQLite 3 (Zero-config embedded marketplace.db)          |   |
|   |  - ACID Transactions: beginTransaction, commit, rollback, FOR UPDATE locks      |   |
|   +---------------------------------------------------------------------------------+   |
+-----------------------------------------------------------------------------------------+
```

---

# SECTION 1: FRONTEND TECHNOLOGIES

---

### 1. JavaScript (ES6+ / ECMAScript 2022)

- **1. What is it?**: JavaScript is the high-level, interpreted scripting language of the web and cross-platform native runtimes. ES6+ brings modern features like arrow functions, `async/await`, destructuring, template literals, and modules.
- **2. Why did we use it?**: Both our mobile app (React Native) and backend (Node.js) run on JavaScript. This enables **full-stack JavaScript**, allowing code re-use, consistent data models, and a single language across the entire project.
- **3. What problem does it solve?**: Eliminates context-switching between different programming languages across frontend and backend.
- **4. How does it work?**: Executed by the Google V8 engine in Node.js and by Hermes / JavaScriptCore on mobile devices.
- **5. Where is it used?**: In every `.js` and `.jsx` file across `app/`, `backend/`, and `admin-web/`.
- **6. Code Example (`app/src/api/client.js`)**:
  ```javascript
  // Destructuring, template literals, async/await, try/catch
  export async function apiRequest(endpoint, options = {}) {
    const token = await getStoredToken();
    const url = `${API_BASE_URL}${endpoint}`;
    // ...
  }
  ```
- **7. What happens if we remove it?**: The entire project cannot execute, as all logic is written in JavaScript.

---

### 2. React 18

- **1. What is it?**: A declarative, component-based UI library developed by Meta for building dynamic user interfaces.
- **2. Why did we use it?**: React enables declarative UI design where the view automatically re-renders when data (state) changes, using a Virtual DOM for web and native bridge for mobile.
- **3. What problem does it solve?**: In traditional JavaScript (vanilla DOM manipulation like `document.getElementById`), synchronizing UI with server data requires tedious manual updates. React automates this.
- **4. How does it work?**: Components are pure JavaScript functions returning UI descriptions. When state changes (`useState`), React calculates the difference (reconciliation/diffing) and efficiently updates only the changed parts of the screen.
- **5. Where is it used?**: In `admin-web/src/App.jsx` and across all screens in `app/src/screens/`.
- **6. Code Example (`app/src/screens/newcomer/HomeScreen.js`)**:
  ```javascript
  import React, { useState, useEffect } from 'react';
  
  export default function HomeScreen({ navigation }) {
    const [areas, setAreas] = useState([]);
    const [selectedArea, setSelectedArea] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      loadReferenceData();
    }, []);
    // ...
  }
  ```
- **7. What happens if we remove it?**: We would have to manually write thousands of lines of imperative DOM or Android XML layout code.

---

### 3. React Native (0.74.5) & Expo SDK 51

- **1. What is it?**: React Native is a mobile application framework that compiles React code to native iOS and Android UI widgets. Expo is an ecosystem and tooling suite built on top of React Native that streamlines development, build, and hardware access.
- **2. Why did we use it?**: Allows developing a true native mobile application for Android and iOS using a single JavaScript codebase, without writing separate Java/Kotlin and Swift code.
- **3. What problem does it solve?**: Native mobile development typically requires two distinct skill sets and codebases. React Native gives 95%+ code sharing.
- **4. How does it work?**: JavaScript code runs on a background JavaScript thread (Hermes engine) and communicates with native platform modules via a high-speed asynchronous bridge or JSI (JavaScript Interface).
- **5. Where is it used?**: In `app/` folder (`app/App.js`, `app/app.json`, `app/package.json`).
- **6. Code Example (`app/App.js`)**:
  ```javascript
  import { View, ActivityIndicator } from 'react-native';
  import { SafeAreaProvider } from 'react-native-safe-area-context';
  import { NavigationContainer } from '@react-navigation/native';
  ```
- **7. What happens if we remove it?**: The mobile app cannot run on Android or iOS devices.

---

### 4. React Navigation 6 (Native-Stack & Bottom-Tabs)

- **1. What is it?**: The standard routing and navigation library for React Native applications.
- **2. Why did we use it?**: Mobile apps require screen transitions, history stacks, tab bars, headers, and gestures. React Navigation handles all of this smoothly.
- **3. What problem does it solve?**: Native mobile apps don't have web URLs (`/login`, `/home`). React Navigation provides stack transitions and bottom tab switching natively.
- **4. How does it work?**:
  - `createNativeStackNavigator`: Uses native iOS/Android navigation primitives for screen push/pop animations.
  - `createBottomTabNavigator`: Renders a persistent bottom navigation bar.
- **5. Where is it used?**:
  - `app/src/navigation/AuthStack.js` (Login $\rightarrow$ Register)
  - `app/src/navigation/NewcomerTabs.js` (Explore $\rightarrow$ Bookings $\rightarrow$ Profile)
  - `app/src/navigation/ExpertTabs.js` (Requests $\rightarrow$ Slots $\rightarrow$ Verification $\rightarrow$ Profile)
- **6. Code Example (`app/src/navigation/NewcomerTabs.js`)**:
  ```javascript
  const Tab = createBottomTabNavigator();
  const Stack = createNativeStackNavigator();

  function HomeStack() {
    return (
      <Stack.Navigator>
        <Stack.Screen name="Explore" component={HomeScreen} />
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="ExpertProfile" component={ExpertProfileScreen} />
        <Stack.Screen name="Book" component={BookScreen} />
      </Stack.Navigator>
    );
  }
  ```
- **7. What happens if we remove it?**: Users would be stuck on a single screen unable to navigate to results, profiles, or booking views.

---

### 5. Vite 5.2

- **1. What is it?**: A next-generation frontend build tool and development server created by Evan You.
- **2. Why did we use it?**: Powers our Admin Web Console (`admin-web/`). It offers instantaneous Hot Module Replacement (HMR) and ultra-fast build speeds using Rollup.
- **3. What problem does it solve?**: Older bundlers like Webpack become slow as projects grow. Vite uses native browser ES Modules (ESM) during development, making page reloads instantaneous (<50ms).
- **4. How does it work?**: Serves source files directly over native ESM without bundling during development; bundles and minifies with Rollup for production.
- **5. Where is it used?**: In `admin-web/vite.config.js` and `admin-web/package.json`.
- **6. Code Example (`admin-web/vite.config.js`)**:
  ```javascript
  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react';

  export default defineConfig({
    plugins: [react()],
    server: { port: 5173 }
  });
  ```
- **7. What happens if we remove it?**: The Admin Web Console cannot be compiled or served in a web browser.

---

### 6. Tailwind CSS 3.4

- **1. What is it?**: A utility-first CSS framework that allows styling elements directly inside JSX class names (e.g., `flex`, `bg-blue-600`, `text-white`, `p-4`).
- **2. Why did we use it?**: Styled the Admin Web Console rapidly without writing thousands of lines of custom CSS files.
- **3. What problem does it solve?**: Prevents CSS naming conflicts, dead CSS code bloat, and messy external stylesheets.
- **4. How does it work?**: Scans all template files (`.jsx`), identifies used utility classes, and generates an optimized, purged stylesheet.
- **5. Where is it used?**: In `admin-web/tailwind.config.js` and `admin-web/src/App.jsx`.
- **6. Code Example (`admin-web/src/App.jsx`)**:
  ```jsx
  <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
    <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
  ```
- **7. What happens if we remove it?**: The Admin Web dashboard would lose all visual layout, styling, colors, and responsive formatting.

---

### 7. React State, Props, and Hooks (`useState`, `useEffect`)

- **1. What is it?**:
  - `useState`: React hook that adds state variables to functional components.
  - `useEffect`: React hook that executes side effects (data fetching, subscriptions, timers) after render.
  - `Props`: Arguments passed from parent components to child components (read-only).
- **2. Why did we use it?**: Manages all dynamic data in our application: search filters, active bookings, input fields, loading spinners, and authenticated user details.
- **3. Code Example (`app/src/screens/newcomer/HomeScreen.js`)**:
  ```javascript
  // STATE:
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedArea, setSelectedArea] = useState(null);

  // EFFECT: Fetch reference data on screen mount
  useEffect(() => {
    async function loadData() {
      const res = await getServices();
      setServices(res.services);
    }
    loadData();
  }, []); // Empty dependency array = runs once on component mount
  ```

---

# SECTION 2: BACKEND TECHNOLOGIES

---

### 8. Node.js

- **1. What is it?**: An open-source, cross-platform JavaScript runtime environment built on Google Chrome's V8 engine that executes JavaScript code outside a web browser.
- **2. Why did we use it?**: Allows writing server-side backend logic, REST APIs, and database connectors in JavaScript. It uses an **asynchronous, non-blocking I/O event-driven architecture**, making it ideal for I/O-intensive network applications like marketplaces.
- **3. What problem does it solve?**: Traditional multi-threaded servers (e.g., Apache with PHP) spawn a new OS thread for every incoming connection, consuming heavy RAM. Node.js handles thousands of concurrent requests on a single thread using the libuv Event Loop.
- **4. Where is it used?**: The entire `backend/` folder runs on Node.js (`server.js`, `package.json`).
- **5. Code Example (`backend/server.js`)**:
  ```javascript
  const express = require('express');
  const app = express();
  const PORT = process.env.PORT || 5000;
  
  app.listen(PORT, async () => {
    console.log(`Bengaluru Newcomer Marketplace API is running on port ${PORT}`);
  });
  ```
- **6. What happens if we remove it?**: The backend API cannot execute.

---

### 9. Express.js (v4.19.2)

- **1. What is it?**: A fast, unopinionated, minimalist web application framework for Node.js.
- **2. Why did we use it?**: Node.js has a bare-bones built-in `http` module, but writing routing, middleware, JSON body parsing, and status code handling from scratch is tedious. Express provides a clean, battle-tested API structure.
- **3. What problem does it solve?**: Simplifies handling HTTP requests (`req`), formulating responses (`res`), mounting URL routes (`/api/bookings`), and chaining middleware functions.
- **4. How does it work?**: Operates as a middleware pipeline. An incoming HTTP request passes sequentially through registered middleware and route handlers until a response is sent (`res.json()`).
- **5. Where is it used?**: In `backend/server.js` and all route handlers in `backend/src/routes/`.
- **6. Code Example (`backend/src/routes/bookings.js`)**:
  ```javascript
  const express = require('express');
  const router = express.Router();
  const { authenticateToken } = require('../middleware/auth');
  const bookingController = require('../controllers/bookingController');

  router.post('/', authenticateToken, bookingController.createBooking);
  router.get('/my', authenticateToken, bookingController.getMyBookings);
  router.patch('/:id/accept', authenticateToken, bookingController.acceptBooking);
  ```
- **7. What happens if we remove it?**: We would have to manually parse HTTP URLs, headers, querystrings, and request streams using raw Node.js sockets.

---

### 10. REST APIs & HTTP Methods

- **1. What is it?**: Representational State Transfer (REST) is an architectural style for networked systems. It uses standard HTTP verbs to perform CRUD (Create, Read, Update, Delete) operations on resources:
  - `GET`: Retrieve data (idempotent, safe).
  - `POST`: Create a new resource.
  - `PUT`: Completely replace an existing resource.
  - `PATCH`: Partially update an existing resource.
  - `DELETE`: Remove a resource.
- **2. Why did we use it?**: Provides a clean, standardized contract between our mobile app (client) and Express server (backend).
- **3. Mapping in Our Project**:
  | Method | Endpoint | Purpose | Implemented In |
  |---|---|---|---|
  | `POST` | `/api/auth/register` | Create user account | `authController.js` |
  | `POST` | `/api/auth/login` | Authenticate & issue JWT | `authController.js` |
  | `GET` | `/api/experts/search` | Search & rank experts | `searchController.js` |
  | `POST` | `/api/bookings` | Create new booking | `bookingController.js` |
  | `GET` | `/api/bookings/my` | Retrieve user bookings | `bookingController.js` |
  | `PATCH`| `/api/bookings/:id/accept`| Expert accepts booking | `bookingController.js` |
  | `PATCH`| `/api/bookings/:id/complete`| Mark service completed | `bookingController.js` |
  | `POST` | `/api/reviews/booking/:id` | Submit verified review | `reviewController.js` |

---

### 11. Middleware & Request-Response Cycle

- **1. What is it?**: Functions that have access to the request object (`req`), response object (`res`), and the `next` function in the application's request-response cycle.
- **2. Why did we use it?**: For cross-cutting concerns like logging, authentication checks, role enforcement, and file parsing before the request reaches the controller.
- **3. Three Key Middleware in Our Codebase**:
  1. **`express.json()`**: Parses incoming JSON request payloads into `req.body`.
  2. **`authenticateToken` (`backend/src/middleware/auth.js`)**: Extracts JWT from `Authorization: Bearer <token>`, verifies signature, fetches user, attaches to `req.user`.
  3. **`requireRole` (`backend/src/middleware/roles.js`)**: Verifies whether `req.user.role` matches required roles (e.g., `'expert'` or `'admin'`).
- **4. Code Example (`backend/src/middleware/roles.js`)**:
  ```javascript
  function requireRole(...allowedRoles) {
    return (req, res, next) => {
      if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Forbidden. Role '${req.user?.role}' is not authorized.`
        });
      }
      next(); // Pass control to the next handler
    };
  }
  ```

---

# SECTION 3: DATABASE TECHNOLOGIES

---

### 12. Dual-Engine Relational Storage: MySQL 8.0 & SQLite 3

- **1. What is it?**:
  - **MySQL 8.0**: An enterprise-grade, client-server relational database management system (RDBMS) utilizing the InnoDB storage engine.
  - **SQLite 3**: A lightweight, serverless, self-contained, zero-configuration SQL database engine that stores data in a single local disk file (`marketplace.db`).
- **2. Why did we use a Dual-Engine Architecture?**:
  - **Problem Solved**: In college project presentations, examiners test projects on laptops without active MySQL servers installed or with differing root passwords. If the project depends strictly on MySQL, it crashes with `ECONNREFUSED` or `ER_ACCESS_DENIED`.
  - **Our Solution (`backend/src/db/pool.js`)**: We engineered an automated database adapter:
    1. The system attempts to connect to live MySQL via `mysql2/promise`.
    2. If MySQL is unavailable, it gracefully falls back to embedded SQLite 3 (`marketplace.db`), runs `schema.sql` and `seed.sql`, and operates with 100% feature parity.
- **3. How does it work?**:
  ```javascript
  // backend/src/db/pool.js
  let useFallback = false;
  try {
    pool = mysql.createPool(poolConfig);
  } catch (err) {
    useFallback = true;
  }

  async function query(sql, params = []) {
    if (useFallback) {
      return await querySqlite(sql, params);
    }
    try {
      const [rows] = await pool.query(sql, params);
      return rows;
    } catch (err) {
      // If MySQL connection drops, switch to SQLite fallback seamlessly!
      if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
        useFallback = true;
        await initSqliteSchemaAndSeed();
        return await querySqlite(sql, params);
      }
      throw err;
    }
  }
  ```
- **4. Viva Defense**: This demonstrates advanced engineering maturity—graceful degradation and zero-config deployment.

---

### 13. SQL, Primary Keys, Foreign Keys & Transactions

- **1. Primary Key**: A unique identifier for every row in a table (e.g., `user_id INT AUTO_INCREMENT PRIMARY KEY`).
- **2. Foreign Key**: A field that links one table to another, ensuring referential integrity (e.g., `expert_id INT, FOREIGN KEY (expert_id) REFERENCES experts(expert_id) ON DELETE RESTRICT`).
- **3. `ON DELETE RESTRICT`**: Prevents accidental deletion of a parent record if child records exist. For instance, a user cannot be deleted if active booking records exist for that user.
- **4. ACID Transactions**: In `bookingController.js` and `reviewController.js`, multiple database operations must succeed or fail together:
  - `connection.beginTransaction()`: Starts an atomic transaction.
  - `FOR UPDATE`: Locks selected rows against concurrent race conditions.
  - `connection.commit()`: Permanently saves changes.
  - `connection.rollback()`: Restores previous state if an error occurs.

---

# SECTION 4: SECURITY & SUPPORTING CONCEPTS

---

### 14. JSON Web Tokens (JWT)

- **1. What is it?**: An open standard (RFC 7519) that defines a compact, URL-safe container for securely transmitting information between parties as a JSON object.
- **2. Why did we use it?**: Enables **stateless authentication**. The server doesn't need to maintain server-side session tables in RAM or Redis.
- **3. How does it work?**: A JWT contains three parts separated by dots (`.`):
  `Header.Payload.Signature`
  - `Header`: Algorithm used (e.g., HMAC SHA256).
  - `Payload`: Claims (`user_id`, `email`, `role`).
  - `Signature`: Cryptographic proof (`HMACSHA256(base64UrlEncode(header) + "." + base64UrlEncode(payload), secret)`).
- **4. Where is it used?**: In `backend/src/middleware/auth.js`.
- **5. Code Example (`backend/src/middleware/auth.js`)**:
  ```javascript
  const jwt = require('jsonwebtoken');

  function generateToken(user) {
    return jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }
  ```

---

### 15. Password Hashing with bcrypt (`bcryptjs`)

- **1. What is it?**: A key derivation function based on the Blowfish cipher that incorporates cryptographic salt to protect against rainbow table attacks.
- **2. Why did we use it?**: **Never store plaintext passwords in a database!** If a database is leaked, hashed passwords remain mathematically unrecoverable.
- **3. How does it work?**:
  - Generates a random cryptographic salt (10 rounds).
  - Computes `hash = bcrypt.hash(password, 10)`.
  - During login, compares using `bcrypt.compare(enteredPassword, storedHash)`.
- **4. Where is it used?**: In `backend/src/controllers/authController.js`.
- **5. Code Example**:
  ```javascript
  // Hashing on Register:
  const passwordHash = await bcrypt.hash(password, 10);

  // Verifying on Login:
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  ```

---

### 16. Multer (Multipart File Uploads)

- **1. What is it?**: A Node.js middleware for handling `multipart/form-data`, primarily used for uploading files.
- **2. Why did we use it?**: Allows Local Experts to upload profile pictures and ID documents (Aadhaar / College ID / Passport) during the verification workflow.
- **3. Security Distinction in Our Codebase**:
  - Profile photos are stored in `backend/uploads/photos/` and served statically via `/uploads/photos/<filename>`.
  - **ID Documents** are stored in `backend/uploads/id_docs/` and are **NEVER** exposed publicly! They can only be accessed by an authenticated Administrator via `/api/admin/verifications/:id/document`.
- **4. Where is it used?**: In `backend/src/middleware/upload.js`.

---

### 17. CORS (Cross-Origin Resource Sharing)

- **1. What is it?**: An HTTP-header-based security mechanism that allows a server to indicate which origins (domains, ports) are permitted to read its resources.
- **2. Why did we use it?**: Our React Native mobile client and Vite web admin run on different ports (`5173`, `8081`) than the backend (`5000`). Without CORS, web browsers block API requests due to Same-Origin Policy.
- **3. Where is it used?**: In `backend/server.js`:
  ```javascript
  const cors = require('cors');
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  ```

---

### 18. Environment Variables (`dotenv`)

- **1. What is it?**: A zero-dependency module that loads environment variables from a `.env` file into Node's `process.env`.
- **2. Why did we use it?**: Separates configuration and secrets (database passwords, JWT secret keys, listening ports) from source code.
- **3. Where is it used?**: In `backend/.env` and loaded at the top of `backend/server.js`:
  ```javascript
  require('dotenv').config();
  const PORT = process.env.PORT || 5000;
  ```

---

### Summary Checklist of Dependencies (From `package.json`)

| Package Name | Category | Project Location | Primary Purpose |
|---|---|---|---|
| `react` | Frontend | `app/`, `admin-web/` | Declarative UI rendering |
| `react-native` | Frontend | `app/` | Compiling React to native mobile views |
| `expo` | Frontend | `app/` | Mobile SDK & development tooling |
| `@react-navigation/*` | Frontend | `app/` | Stack & tab mobile navigation |
| `expo-secure-store` | Frontend | `app/` | Keychain/Keystore encrypted token persistence |
| `vite` | Frontend | `admin-web/` | Fast web dev server and bundler |
| `tailwindcss` | Frontend | `admin-web/` | Utility-first CSS styling |
| `lucide-react` | Frontend | `admin-web/` | SVG icons for admin dashboard |
| `express` | Backend | `backend/` | REST API HTTP server |
| `mysql2` | Database | `backend/` | MySQL connection pool & promise queries |
| `sqlite3` | Database | `backend/` | Embedded zero-config database fallback |
| `bcryptjs` | Security | `backend/` | Cryptographic password hashing |
| `jsonwebtoken` | Security | `backend/` | Stateless JWT authentication |
| `multer` | Utilities | `backend/` | Multipart file upload management |
| `cors` | Security | `backend/` | Cross-Origin resource sharing |
| `dotenv` | Config | `backend/` | Environment variable management |
