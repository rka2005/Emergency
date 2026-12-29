# Emergency — 1-Hour Express Pharmacy & Healthcare Delivery

**Emergency** is a fast, affordable online pharmacy and medicine delivery web application built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. It delivers prescription and OTC medicines, cold-chain biologics (`2°C–8°C`), and healthcare devices directly to patients in under 60 minutes at wholesale minimal prices (`20%–70%` below regular chemist MRP).

---

## Overview

Traditional retail pharmacies mark up medicine prices to cover storefront rentals and distributor margins, and often lack stock or return flexibility. **Emergency** bridges this gap with a patient-first digital storefront and pharmacy dashboard that provides:

- **Landing Experience (`/`)**: Value proposition, live MRP vs. Emergency price comparison table, 6 core service pillars, interactive Rx upload simulator modal, FAQ accordion, and 24/7 support & callback request form.
- **Pharmacy Dashboard (`/dashboard`)**: Searchable and filterable medicine catalog, OTC-only filter, prescription (`Rx`) file upload & order flow, daily medication timetable & dose tracker, shopping cart drawer, past order history with one-click reorder, and live rider map tracking.
- **Authentication Portal (`/login` & Modal)**: Seamless Sign In / Sign Up flows with instant demo credential autofill and browser session persistence.

---

## Purpose

The primary goal of **Emergency** is to make life-saving and everyday healthcare:

1. **Affordable**: Eliminate middleman markups by surfacing direct wholesale-style pricing with transparent MRP savings.
2. **Immediate**: Deliver critical medications from hyper-local dark-store hubs (`3–4 km` radius) within `≤ 60 minutes`.
3. **Complete & Reliable**: Maintain availability across acute, chronic (diabetes, cardiac, hypertension), allergy, digestive, and medical device categories—including temperature-controlled cold-chain handling (`2°C–8°C`).
4. **Patient-Friendly**: Simplify adherence with a built-in morning/afternoon/night medicine timetable, 3-day hassle-free returns, and 1-click prescription uploads.

---

## Features

| Feature | Category | Description |
| :--- | :--- | :--- |
| **1-Hour Express Delivery** | Fulfillment | Hyper-local dark-store dispatch model with per-medicine ETA badges (`25–42 mins`) and cold-chain (`2–8°C`) indicators. |
| **Minimal Wholesale Pricing** | Pricing | Built-in MRP discount calculation (`% OFF`) on every catalog item plus a live price comparison benchmark table on the landing page. |
| **Search & Category Filtering** | Catalog | Real-time search by medicine name or salt composition, 5 category filters (`Fever & Pain`, `Cold & Immunity`, `Diabetes & Heart`, `First Aid & Devices`, `Digestive Care`), and a `No prescription needed` (OTC) toggle. |
| **Prescription (Rx) Upload** | Compliance | Upload doctor prescriptions (`JPG`, `PNG`, or `PDF` up to `5 MB` on the dashboard) with optional Rx medicine selection, pharmacist notes, and instant verification simulation on the landing page. |
| **Daily Medicine Timetable** | Adherence | Configure Morning, Afternoon, and Night slots, dose quantities (`0.5`, `1`, `2`), duration (`1–90` days), and food timing (`Before food` / `After food`), with automatic strip calculation and one-click cart addition. |
| **Live Rider Tracking Map** | Tracking | Real-time route visualization using Google Maps JavaScript API (with an automatic interactive SVG map fallback), play/pause/reset controls, speed toggle (`1x`/`2x`/`4x`), zoom, and fullscreen mode. |
| **Shopping Cart & Checkout** | Ordering | Slide-over cart drawer with quantity steppers, MRP savings breakdown, free delivery summary, Rx attachment enforcement for Rx items, and order confirmation. |
| **Order History & Reorder** | Account | Persistent per-user order history showing order IDs (`SB-XXXXXX`), timestamps, Rx notes/files, and one-click reorder into the cart. |
| **Patient Auth Portal** | Authentication | Modal and dedicated `/login` page supporting Sign In, Sign Up, and a one-click **Demo Fill** helper (`Emergency@2026`). |
| **24/7 Support & FAQs** | Assistance | Interactive FAQ accordion, toll-free helpline, WhatsApp link, email contact, and a 3-minute pharmacist callback request form. |

---

## Tech Stack

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router + Turbopack) | `16.5.3` (`cacheComponents`, `partialPrefetching` enabled) |
| **UI Library** | React & React DOM | `19.3.0` |
| **Language** | TypeScript | `^5` (`strict: true`) |
| **Styling** | Tailwind CSS | `^4` (`@tailwindcss/turbopack`) + custom CSS keyframe animations |
| **Icons** | Lucide React | `^1.65.0` |
| **Animations** | DotLottie React | `^0.21.0` (Hero delivery Lottie animation) |
| **Maps & Tracking** | Google Maps JS API + SVG Fallback | Loaded dynamically via `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` |
| **State & Storage** | React Hooks + `localStorage` | `useSyncExternalStore` synced via custom storage events (`medirush_user`, `sb-data:<user>`) |
| **Linting** | ESLint | `^9` with `eslint-config-next` (`core-web-vitals` + `typescript`) |
| **Typography** | `next/font/google` | `Geist` and `Geist_Mono` |

---

## Project Structure

```text
energency/
├── README.md
└── frontend/
    ├── .env                              # Local environment variables (not committed)
    ├── .env.example                      # Environment variable template
    ├── .gitignore                        # Git ignore rules
    ├── AGENTS.md                         # Next.js agent guidelines
    ├── eslint.config.mjs                 # ESLint configuration
    ├── next.config.ts                    # Next.js & Turbopack configuration
    ├── package.json                      # Scripts and dependencies
    ├── tsconfig.json                     # TypeScript compiler configuration
    ├── public/
    │   ├── file.svg
    │   ├── globe.svg
    │   ├── next.svg
    │   ├── sasta-bazar.png               # Brand logo / favicon asset
    │   ├── vercel.svg
    │   └── window.svg
    └── src/
        ├── app/
        │   ├── favicon.ico
        │   ├── globals.css               # Tailwind CSS import & custom animations
        │   ├── layout.tsx                # Root metadata, fonts, and HTML shell
        │   ├── page.tsx                  # Entry view switcher (Landing / Dashboard + LoginModal)
        │   ├── dashboard/
        │   │   └── page.tsx              # Standalone /dashboard route
        │   └── login/
        │       └── page.tsx              # Standalone /login route
        └── components/
            ├── dashboard.tsx             # Catalog, Rx upload, cart, timetable, orders & tracking tabs
            ├── landing.tsx               # Marketing landing page, price table, FAQs & Rx modal
            ├── live-rider-map.tsx        # Google Maps + SVG fallback live delivery tracker
            └── login.tsx                 # Sign In / Sign Up form, modal wrapper & session hooks
```

---

## Frontend and Backend Setup

### Prerequisites

- **Node.js**: `v20` or later (compatible with `@types/node: ^20` and Next.js `16.5.3`)
- **npm** (comes with Node.js)
- *(Optional)* A **Google Maps JavaScript API** key if you want the live Google Map view instead of the built-in interactive SVG map.

### 1. Frontend Setup

1. **Navigate to the `frontend` directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` (or `.env`) and optionally add your Google Maps API key:
   ```env
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
   ```
   > **Note:** Leaving `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` empty is fully supported—`LiveRiderMap` will automatically switch to its built-in interactive SVG route simulator.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Available Scripts (`frontend/package.json`):**
   | Command | Purpose |
   | :--- | :--- |
   | `npm run dev` | Starts the Next.js development server |
   | `npm run build` | Creates an optimized production build |
   | `npm run start` | Runs the production Next.js server |
   | `npm run lint` | Runs ESLint across the frontend codebase |
   | `npx tsc --noEmit` | Runs TypeScript type checking without emitting files |

### 2. Backend Setup

Currently, **there is no separate `backend/` server or external database in this repository**. The application runs as a self-contained client-side architecture powered by Next.js:

- **Catalog & Pricing**: Defined locally in `frontend/src/components/dashboard.tsx` (`MEDICINES`) and `frontend/src/components/landing.tsx` (`PRICE_COMPARISON`).
- **Authentication & User Session**: Stored in browser `localStorage` under `medirush_user` and synchronized across components via the `medirush_auth_change` event (`frontend/src/components/login.tsx`).
- **Timetable, Dose Tracking & Order History**: Persisted per user in browser `localStorage` under `sb-data:<userName>` (falling back to in-memory state if `localStorage` is unavailable).
- **Live Rider Telemetry**: Simulated along predefined Sector 18–Sector 15 NCR waypoints (`ROUTE_WAYPOINTS`) in `frontend/src/components/live-rider-map.tsx`.

**Connecting a Future Backend:**
If you add a backend service (e.g., Node.js/Express, FastAPI, or Next.js Route Handlers under `frontend/src/app/api/`):
1. Create a `backend/` directory at the project root (or API routes inside `frontend/src/app/api/`).
2. Add a backend base URL variable in `frontend/.env.local` (e.g., `NEXT_PUBLIC_API_URL=http://localhost:8000`).
3. Replace the `localStorage` persistence helpers in `login.tsx` and `dashboard.tsx` with authenticated API requests for user auth, catalog inventory, prescription file storage, order creation, and WebSocket/SSE rider coordinates.

---

## Useful Tips

- **Instant Demo Login**: On the Sign In modal or `/login` page, click the demo-fill button to populate sample credentials (`aarav.sharma@example.com` / `Emergency@2026`) and explore the full dashboard immediately.
- **Map Testing Without an API Key**: You can test every tracking control (Play/Pause, `1x`/`2x`/`4x` speed, Reset, Zoom, and Fullscreen) without configuring Google Maps—the SVG fallback renders the complete delivery route out of the box.
- **Prescription Upload Limits**: On the dashboard, Rx uploads validate file types (`image/*` and `application/pdf`) and enforce a maximum size of **5 MB**.
- **Resetting Local Data**: Because sessions, medicine timetables, and order history live in `localStorage`, clearing your browser site data (or signing out) cleanly resets your local state.
- **Routes Available**:
  - `/` — Landing page with modal login and inline dashboard view switching
  - `/dashboard` — Direct pharmacy catalog, timetable, orders, and live tracker
  - `/login` — Dedicated sign-in and registration page

---

## Conclusion

**Emergency** delivers a complete, responsive, and user-centric online pharmacy experience—combining transparent minimal pricing, fast prescription handling, daily dose scheduling, and interactive live delivery tracking in a modern Next.js + TypeScript frontend. Whether used as a rapid prototype or as the foundation for a full-stack healthcare platform, it is structured cleanly for easy extension.

---

## Contact Info for Support

For medical support, prescription assistance, or technical queries:

- **24/7 Toll-Free Emergency Helpline**: `1800-890-EMERGENCY`
- **WhatsApp Support**: `+91 98765 43210`
- **Email**: [support@emergency.health](mailto:support@emergency.health)
- **Central Dispatch Hub**: Sector 18 Automated Hub, NCR
