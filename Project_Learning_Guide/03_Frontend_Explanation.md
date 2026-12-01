# 03. Frontend Architecture & Screen-by-Screen Walkthrough

This document explains the entire frontend subsystem of the **Bengaluru Newcomer Marketplace**. It covers the cross-platform mobile client (`app/`) built with **React Native & Expo**, as well as the administrator web console (`admin-web/`) built with **React & Vite**.

---

## 1. How the Mobile Frontend Starts Up

When you launch the mobile application using `npx expo start`, here is the exact boot lifecycle:

```
[ 1. Metro Bundler Starts ]
Expo CLI launches Metro Bundler on port 8081. It compiles JavaScript, JSX, and assets into a single bundle.

[ 2. Native App Launches ]
Expo Go or standalone APK loads the JavaScript bundle into Hermes engine (Android) or JavaScriptCore (iOS).

[ 3. Entry Point: app/App.js ]
App.js is the root React component mounted inside <SafeAreaProvider> and <NavigationContainer>.

[ 4. Authentication Check (useEffect) ]
App component calls checkAuth() -> queries getStoredToken() from SecureStore.
  - If token exists -> calls GET /api/auth/me to fetch fresh user profile.
  - If valid -> sets currentUser state -> conditionally mounts NewcomerTabs or ExpertTabs.
  - If no token or expired -> sets currentUser to null -> mounts AuthStack (Login / Register).
```

### Root Component Source Code (`app/App.js`)

```javascript
export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await getStoredToken();
      if (token) {
        const res = await getMe();
        if (res.success && res.user) {
          setCurrentUser(res.user);
        } else {
          await setStoredToken(null);
        }
      }
    } catch (e) {
      await setStoredToken(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F172A' }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer>
        {!currentUser ? (
          <AuthStack onLoginSuccess={(user) => setCurrentUser(user)} />
        ) : currentUser.role === 'expert' ? (
          <ExpertTabs onLogout={() => setCurrentUser(null)} user={currentUser} />
        ) : (
          <NewcomerTabs onLogout={() => setCurrentUser(null)} user={currentUser} />
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
```

---

## 2. Dynamic Role-Based Routing Architecture

The application implements **declarative role-based routing**. The user interface rendered depends entirely on the authenticated user's `role`:

```
                           [ NavigationContainer ]
                                      |
              +-----------------------+-----------------------+
              |                       |                       |
       [ !currentUser ]      [ role === 'expert' ]     [ role === 'user' ]
              v                       v                       v
      +---------------+       +---------------+       +---------------+
      |   AuthStack   |       |  ExpertTabs   |       | NewcomerTabs  |
      +---------------+       +---------------+       +---------------+
      | - Login       |       | - Requests    |       | - FindExperts |
      | - Register    |       | - Avail Slots |       |   (HomeStack) |
      +---------------+       | - Verification|       | - MyBookings  |
                              | - Account     |       | - Profile     |
                              +---------------+       +---------------+
```

### A. AuthStack (`app/src/navigation/AuthStack.js`)
- Manages authentication before login.
- Contains two screens: `LoginScreen` and `RegisterScreen`.
- When registration or login succeeds, calls `onLoginSuccess(user)`, causing `App.js` to immediately switch the navigation tree to `NewcomerTabs` or `ExpertTabs`.

### B. NewcomerTabs (`app/src/navigation/NewcomerTabs.js`)
- Contains 3 bottom tabs:
  1. **Find Experts (`HomeStack`)**: A nested native stack navigator containing:
     - `HomeScreen`: Filter selection (Neighbourhood, Services, Languages).
     - `ResultsScreen`: Displays ranked list of matched experts with reason chips.
     - `ExpertProfileScreen`: Deep inspection of an expert (bio, languages, services, reviews).
     - `BookScreen`: Date/slot selection and booking dispatch.
  2. **My Bookings (`MyBookingsScreen`)**: Active and past bookings, status badges, payment buttons, and review submission dialog.
  3. **My Profile (`ProfileScreen`)**: Account details, phone, email, and Logout action.

### C. ExpertTabs (`app/src/navigation/ExpertTabs.js`)
- Contains 4 bottom tabs for the Local Expert:
  1. **Booking Requests (`ExpertRequestsScreen`)**: List of incoming requests with Accept/Reject/Complete buttons and earnings calculations.
  2. **Weekly Slots (`AvailabilityScreen`)**: Interactive 7-day $\times$ 3-slot matrix to configure working hours.
  3. **ID Verification (`VerificationStatusScreen`)**: Upload Aadhaar/College ID and check admin verification status.
  4. **Account (`ProfileScreen`)**: Profile management and Logout.

---

## 3. How the Frontend Communicates with the Backend (`client.js` & `config.js`)

In React Native mobile development, communication with a local server requires special network configuration because the mobile device / emulator runs in a separate virtualized network:

### Network Host Configuration (`app/src/config.js`)

```javascript
import { Platform } from 'react-native';

// In development:
// - Android Emulator uses 10.0.2.2 to reach host laptop localhost
// - iOS Simulator and Web use localhost
const DEFAULT_HOST = Platform.select({
  android: '10.0.2.2',
  ios: 'localhost',
  default: 'localhost'
});

export const API_BASE_URL = `http://${DEFAULT_HOST}:5000/api`;
```

### The API Request Client (`app/src/api/client.js`)

All network requests in the mobile app route through a single centralized function: `apiRequest(endpoint, options)`.

```javascript
export async function apiRequest(endpoint, options = {}) {
  const token = await getStoredToken(); // Retrieves JWT from SecureStore
  const url = `${API_BASE_URL}${endpoint}`;

  const headers = {
    Accept: 'application/json',
    ...(options.headers || {})
  };

  // Add Content-Type: application/json unless body is multipart FormData (file upload)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Inject Bearer Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });

  // Automatic Session Expiry Handling:
  if (response.status === 401) {
    await setStoredToken(null); // Clear expired token
    throw new Error('Session expired. Please log in again.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}
```

#### Why This Centralized Client is Critical for Viva:
1. **DRY (Don't Repeat Yourself)**: You don't have to manually attach `Authorization: Bearer <token>` in every single API call.
2. **Automatic Token Expiry Guard**: If the server returns `401 Unauthorized`, the client immediately clears the invalid token from `SecureStore`, triggering a redirect to the login screen.
3. **FormData Support**: When an expert uploads an ID photo (`FormData`), the browser/engine automatically generates the `multipart/form-data; boundary=...` header. Manually forcing `application/json` would break file uploads.

---

## 4. Key React Native Screens Walkthrough

---

### Screen 1: `HomeScreen.js` (Hyperlocal Filter Hub)

- **Purpose**: Allows newcomers to select their target neighbourhood, required assistance services, and spoken languages.
- **Key States**:
  - `areas`: Array of Bengaluru localities fetched from `GET /api/areas`.
  - `services`: Array of service categories fetched from `GET /api/services`.
  - `languages`: Spoken languages fetched from `GET /api/languages`.
  - `selectedArea`, `selectedServices`, `selectedLanguages`.
- **Search Dispatch Action**:
  ```javascript
  const handleSearch = () => {
    navigation.navigate('Results', {
      areaId: selectedArea,
      needs: selectedServices, // Array of service_ids
      languages: selectedLanguages
    });
  };
  ```
- **UI Elements**: Uses chip buttons (`TouchableOpacity`) that toggle active state and highlight with blue borders (`#2563EB`).

---

### Screen 2: `ResultsScreen.js` (Ranked Results & Explainability)

- **Purpose**: Displays the ranked list of candidate experts returned by the Bayesian ranking algorithm.
- **Key Functionality**:
  1. In `useEffect`, constructs the querystring:
     ```javascript
     const params = new URLSearchParams();
     if (areaId) params.append('area', areaId);
     if (needs.length) params.append('needs', needs.join(','));
     if (languages.length) params.append('language', languages.join(','));
     const res = await searchExperts(params.toString());
     setExperts(res.results);
     ```
  2. Renders each expert using the custom component `<ExpertCard />`.
  3. Displays **Explainability Reason Chips** (e.g., `Covers all 2 requested needs`, `Knows Koramangala`, `Speaks Kannada, English`).
  4. Clicking on any card navigates to `ExpertProfileScreen` with `{ expertId: item.expert_id }`.

---

### Screen 3: `BookScreen.js` (Service Request Dispatch)

- **Purpose**: Allows the newcomer to schedule a booking with the chosen expert.
- **Key Inputs**:
  - Service selection dropdown/chips.
  - Date picker / Date input (e.g., `2026-11-20`).
  - Time slot selector: `morning` (9 AM - 12 PM), `afternoon` (1 PM - 4 PM), `evening` (5 PM - 8 PM).
  - Context notes text input (e.g., "Need help inspecting a PG lease on 5th Block Koramangala").
- **Booking Submission**:
  ```javascript
  const handleBook = async () => {
    setSubmitting(true);
    try {
      const payload = {
        expert_id: expertId,
        service_id: selectedServiceId,
        booking_date: date,
        time_slot: slot,
        notes: notes
      };
      await createBooking(payload);
      Alert.alert('Success', 'Booking request sent to local expert!');
      navigation.navigate('MyBookings');
    } catch (err) {
      Alert.alert('Booking Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };
  ```

---

### Screen 4: `MyBookingsScreen.js` (Booking Lifecycle & Reviews)

- **Purpose**: Displays all bookings for the logged-in newcomer.
- **Key Interactions**:
  1. Displays color-coded status badges via `<StatusBadge status={booking.status} />`:
     - `requested`: Amber badge ("Pending Expert Acceptance")
     - `accepted`: Blue badge ("Confirmed by Expert")
     - `completed`: Green badge ("Service Finished")
     - `rejected` / `cancelled`: Red badge
  2. **Payment Simulation Button**: If status is `accepted` and `payment_status` is `unpaid`, shows "Pay Now (Mock Escrow)".
  3. **Verified Review Modal**: If status is `completed`, shows "Rate & Review Expert". Newcomer selects 1 to 5 stars and writes feedback.

---

### Screen 5: `ExpertRequestsScreen.js` (Expert Action Hub)

- **Purpose**: The primary screen for local experts to manage incoming work.
- **Key Features**:
  1. **Earnings Summary Card**: Calculates total earned (₹), pending earnings from active bookings, and count of completed jobs.
  2. **Action Buttons**:
     - **Accept Button**: Calls `PATCH /api/bookings/:id/accept`. State changes to `accepted`.
     - **Reject Button**: Calls `PATCH /api/bookings/:id/reject`.
     - **Complete Button**: When the session ends, expert taps "Mark Completed" (`PATCH /api/bookings/:id/complete`).

---

### Screen 6: `AvailabilityScreen.js` (Weekly Schedule Matrix)

- **Purpose**: Allows the expert to toggle their working slots across the week.
- **Data Structure**: Array of slot objects:
  `[{ weekday: 'Saturday', time_slot: 'morning' }, { weekday: 'Sunday', time_slot: 'afternoon' }]`
- **UI Grid**: 7 rows (Monday through Sunday) $\times$ 3 columns (Morning, Afternoon, Evening). Tapping a cell toggles it between active (green) and inactive (gray).
- **Save Action**: Calls `PUT /api/experts/availability` with the updated array.

---

## 5. Reusable UI Components (`app/src/components/`)

1. **`ExpertCard.js`**:
   - Displays expert photo, name, occupation, years in Bengaluru, starting price (₹/hr), smoothed Bayesian rating (e.g., `★ 4.8`), and `<ReasonChips />`.
2. **`ReasonChips.js`**:
   - Renders explainable badges generated by the backend ranking algorithm (e.g., `Knows Indiranagar`, `Neutral 4.0 prior`).
3. **`StatusBadge.js`**:
   - Renders standardized rounded badges with matching semantic colors for booking states (`requested`, `accepted`, `completed`, `cancelled`).
4. **`SlotPicker.js`**:
   - Compact selection buttons for `morning`, `afternoon`, and `evening` intervals.

---

## 6. How the Frontend Handles Loading States & Errors

Every major screen in our mobile app implements a consistent 3-stage state pattern:

```javascript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

// In render:
if (loading) {
  return <ActivityIndicator size="large" color="#2563EB" />;
}

if (error) {
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity onPress={retryFunction}>
        <Text>Tap to Retry</Text>
      </TouchableOpacity>
    </View>
  );
}

return <FlatList data={data} ... />;
```

This guarantees that the user never faces a frozen or blank screen while asynchronous network requests are in flight.
