# Autoverse

An immersive, cinematic luxury automotive showcase and real-time 3D vehicle configurator built with React, Vite, Three.js / React Three Fiber, Express, and Prisma.

---

## Architecture & Tech Stack

### Frontend (`frontend/`)
- **Core:** React 18, Vite 5, React Router v6 with route-level `React.lazy()` code splitting.
- **3D Engine:** Three.js (`0.169`), React Three Fiber (`@react-three/fiber`), React Three Drei (`@react-three/drei`), offline local Draco mesh decompression (`/draco/`), and Poly Haven studio HDRI reflections (`/hdri/`).
- **Design System:** Archivo throughout; tokens in `src/styles/theme.css`. The homepage uses the dark theme (`.app.is-dark`), other pages the light one.
- **Photos first, 3D on request:** the homepage opens with a photo (`src/components/home/PhotoHero.jsx`). `src/components/CarStage.jsx` shows a photo and only loads the 3D viewer when someone asks for it. Laptops with built-in graphics get the viewer without screen effects.
- **Customizing studio:** `src/pages/Configurator.jsx`. Options, prices and engine figures are in `src/config/build.js` and are placeholders. Engine sounds are real recordings (`public/sound/cars/`, cue times and credits in `src/audio/recordings.js`, played by `recordedEngine.js`). The V12 and the electric motor are computed in `src/audio/engineSynth.js`, which is also the fallback. The shared starter motor is a clip, `public/sound/starter.mp3`, made with earshot from public-domain recordings. Lamp, roof and exhaust positions per car are in `src/three/vehicleConfig.js`.
- **Business details:** name, showrooms, time zones, phone, email, currency and deposit live in `src/config/business.json`, which the server uses too. They are placeholders: replace them before launch.
- **Media Optimization:** Responsive AVIF & WebP photography (`1376w` and `768w`) served via `<PictureImage>` with original `.jpg` fallbacks preserved.

### Backend (`backend/`)
- **API Server:** Node.js + Express 4 with Helmet, CORS, rate limiting, `express-validator`, JWT authentication, email verification and password reset by emailed code. In production it also serves the built website (`src/website.js`).
- **Database:** Prisma ORM (`backend/prisma/schema.prisma`) supporting PostgreSQL models (`Users`, `Brands`, `Categories`, `Cars`, `CarImages`, `CarModels3D`, `Specifications`, `Accessories`, `Bookings`, `Favourites`, `Reviews`, `Payments`, `OTPVerifications`) plus an automatic seeded in-memory relational store (`USE_PRISMA=false`) for zero-setup local evaluation and automated testing.

---

## Going live

See [GO-LIVE.md](./GO-LIVE.md). `npm run build` then `npm start` in the project root runs the website, API and database setup as one server.

## Local Development Setup

**Just want to see the site on Windows?** Double-click `Start Autoverse.bat`. It starts both servers and opens the browser. After changing frontend code, run `npm run build` in `frontend/` to see the change there.

Use **Node.js 20+** (Node.js 22+ recommended).

### 1. Backend (`:5000`)

```sh
cd backend
npm ci
```

Create your local environment file from the template:

```sh
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Configure `backend/.env`:
- **In-memory demo mode (no PostgreSQL required):** Set `USE_PRISMA=false` and set a strong random `JWT_SECRET`. Seeded vehicles, reviews, accessories, and demo accounts reset on server restart.
- **PostgreSQL mode:** Set `USE_PRISMA=true`, configure `DATABASE_URL`, and initialize the database:
  ```sh
  npm run prisma:generate
  npx prisma migrate deploy
  npm run prisma:seed
  ```
- Keep all credentials, SMTP keys, and `JWT_SECRET` strictly private.

Start the API server:

```sh
npm run dev
```

### 2. Frontend (`:5173`)

In a second terminal:

```sh
cd frontend
npm ci
```

Vite automatically proxies `/api` requests to `http://localhost:5000`. If hosting the API separately, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

Use `npm start` to view the site (it builds first, then runs the fast version on port 5173). `npm run dev` is for editing code and is slower:

```sh
npm start
npm run dev
npm run build
```

> If the backend API is offline, the frontend falls back to `frontend/src/services/fallbackData.js` so collection browsing and 3D viewing still function. Authentication, bookings, and persisted favourites require the backend server.

---

## 3D Assets, Lighting, Decoders & Fallbacks

All 3D models, HDRI environments, Draco decoders, and optimized imagery are cataloged with sources and licenses in [ASSET_MANIFEST.md](./ASSET_MANIFEST.md).

- **Normalized Draco-Compressed GLB Models (`frontend/public/models/cars/`):**
  - **Porsche 911 Carrera** (`/models/cars/porsche-911.glb`) — Karol Miklas / Lionsharp Studios (`CC-BY-SA-4.0`)
  - **BMW M5 Competition** (`/models/cars/bmw-m5.glb`) — Outlaw Games™ (`CC-BY-NC-4.0`) — supports paint, finish, wheels, articulated L/R doors, headlights, and interior cabin customization
  - **Audi RS e-tron GT** (`/models/cars/audi-etron-gt.glb`) — gbarzu (`CC-BY-4.0`) — supports paint, finish, wheels, headlights, and interior cabin customization
  - **Cadillac Escalade V-Series** (`/models/cars/cadillac-escalade.glb`) — David_Holiday (`CC-BY-4.0`) — supports paint, finish, wheels, headlights, OLED screens, and interior cabin customization
- **Studio Lighting & Offline Decoders:**
  - HDRI environments `/hdri/studio_small_08_1k.hdr` and `/hdri/studio_small_09_1k.hdr` from Poly Haven (`CC0`).
  - Local Three.js Draco decoder files under `frontend/public/draco/` (Apache-2.0 / MIT).
- **Missing 3D Model Photography Fallbacks:**
  - **Aston Martin DB12 S Volante** (`aston-martin-db12-volante`) and **Mercedes-Benz E-Class Cabriolet** (`mercedes-e-class-cabriolet`) do not yet ship dedicated GLB meshes. Rather than rendering primitive geometry or cross-model stand-ins, AUTOVERSE 3.0 automatically presents vehicle-specific high-resolution studio photography (`StudioFallbackPhoto` / Hero photo stage) with finish swatches and documents the required GLB specifications in `ASSET_MANIFEST.md`.

---

## Verification

- **Backend API Test Suite (`cd backend && npm test`):** Vitest + Supertest integration suite covering authentication + dual OTP verification, vehicle catalog/filters/3D metadata, accessories, bookings, and favourites.
- **Frontend Production Build (`cd frontend && npm run build`):** Verified clean Vite + Rollup chunked bundle build (`react-vendor`, `three-vendor`, `motion-vendor`, and lazy route chunks).
- **Browser & Responsive Inspection:** Verified in live headless Chromium across desktop (`1440x900`) and mobile (`390x844`) viewports including full homepage scroll-through (sections 1–10 + footer), Collection (`/cars`), Vehicle Details (`/cars/:slug`), and 360° Configurator (`/configurator`).
