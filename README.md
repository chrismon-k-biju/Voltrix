# VolTrix - Turf Booking Platform

A full-stack sports turf booking and management platform built with **React.js (Vite + Tailwind CSS + React Router)** and **Node.js / Express / MongoDB**.

## Project Structure

```
Voltrix---Turf-Booking/
├── client/          # React.js frontend (Vite + Tailwind CSS)
│   ├── public/images/
│   └── src/
│       ├── components/   # Navbar, Footer, LogoutModal, AdminLayout, OwnerLayout
│       ├── context/      # AuthContext, DataContext
│       ├── pages/
│       │   ├── public/   # Home, About, Auth, Venues, TurfDetails, Payment, Profile, ListTurf
│       │   ├── admin/    # Dashboard, Bookings, Turfs, Users, Revenue & Offers, Settings
│       │   └── owner/    # Dashboard, Calendar, TurfManagement, Revenue, Reviews, Settings
│       └── services/     # API client
├── server/          # Express + Mongoose REST API
│   ├── models/      # User, Turf, Booking
│   ├── routes/      # /api/users, /api/turfs, /api/bookings
│   └── server.js
└── package.json     # Workspace convenience scripts
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Start the backend server (port 5000):**
   ```bash
   npm run dev:server
   ```
3. **Start the React frontend (port 5173):**
   ```bash
   npm run dev:client
   ```
4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

> **Note:** If MongoDB is not running locally, the React frontend automatically falls back to built-in seed data and `localStorage` so all flows (Player, Owner, and Admin portals) remain testable out of the box.
