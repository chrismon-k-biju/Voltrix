# VolTrix - Turf Booking Platform

A full-stack sports turf booking and management platform built with **React.js (Vite + Tailwind CSS + React Router)** and **Firebase (Cloud Firestore + Firebase Authentication)**.

## Project Structure

```
Voltrix/
├── client/          # React.js frontend (Vite + Tailwind CSS + Firebase)
│   ├── .env         # Firebase Web App credentials (gitignored)
│   ├── .env.example # Template for Firebase config
│   ├── public/images/
│   └── src/
│       ├── firebase.js   # Firebase App, Auth, Firestore, & Secondary Admin Auth
│       ├── components/   # Navbar, Footer, LogoutModal, ProtectedRoute, AdminLayout, OwnerLayout
│       ├── context/      # AuthContext (Firebase Auth), DataContext (Live Firestore Sync)
│       ├── pages/
│       │   ├── public/   # Home, About, Auth, Venues, TurfDetails, Payment, Profile, ListTurf
│       │   ├── admin/    # Dashboard, Bookings, Turfs, Users, Revenue & Offers, Disputes, Settings
│       │   └── owner/    # Dashboard, Calendar, TurfManagement, Revenue, Reviews, Settings
│       ├── services/     # firebaseService.js
│       └── utils/        # slots.js (dynamic slots, pricing, QR pass, CSV/receipt export)
└── package.json
```

## Firebase Setup (`voltrix`)

1. In [Firebase Console](https://console.firebase.google.com/), open your **`voltrix`** project:
   - Enable **Authentication → Sign-in method → Email/Password**.
   - Create a **Cloud Firestore** database (start in Test mode for development).
   - Register a **Web App (`</>`)** under **Project Settings → Your apps** and copy the config values.
2. Paste those values into `client/.env`:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=voltrix.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=voltrix
   VITE_FIREBASE_STORAGE_BUCKET=voltrix.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
3. To create your first **Admin** account:
   - Sign up on `/signup` with your admin email & password.
   - In Firebase Console → **Firestore Database → `users`**, open your user document and change `role` from `"user"` to `"admin"`.

## Running the App (Any Device on Wi-Fi)

```powershell
cd client
node node_modules/vite/bin/vite.js
```

Open `http://localhost:5173` on your PC, or open the **Network URL** (e.g., `http://192.168.x.x:5173`) from any phone or tablet on the same Wi-Fi.
