# Ecommerce Monorepo

Full-stack ecommerce app — React web, React Native mobile, and Express/Prisma API — managed with pnpm workspaces and Turborepo.

## Project Structure

```
ecommerce/
├── apps/
│   ├── api/        # Express + Prisma + PostgreSQL backend (port 4000)
│   ├── web/        # React + Vite frontend (port 5173)
│   └── mobile/     # React Native + Expo (Android / iOS)
└── packages/
    └── types/      # Shared TypeScript types used by all apps
```

## Prerequisites

Before you begin, make sure you have the following installed:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | >= 20 | https://nodejs.org |
| pnpm | >= 9 | `npm install -g pnpm` |
| PostgreSQL | >= 14 | https://www.postgresql.org/download |
| Expo Go (mobile) | Latest | App Store / Google Play |

---

## 1. Clone & Install Dependencies

```bash
git clone <repo-url>
cd ecommerce
pnpm install
```

This installs dependencies for all apps at once.

---

## 2. Backend (API)

### 2a. Configure environment

```bash
cd apps/api
cp .env.example .env
```

Edit `apps/api/.env` and fill in your values:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce"
PORT=4000
NODE_ENV=development

JWT_ACCESS_SECRET=your-access-secret-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173
```

Replace `user`, `password`, and `ecommerce` with your actual PostgreSQL credentials and database name.

### 2b. Set up the database

```bash
# From the repo root
pnpm --filter @ecommerce/api db:migrate   # run migrations
pnpm --filter @ecommerce/api db:seed      # seed sample data
```

Or from inside `apps/api/`:

```bash
cd apps/api
npx prisma migrate dev
npx tsx src/config/seed.ts
```

### 2c. Start the API server

```bash
# From the repo root
pnpm --filter @ecommerce/api dev
```

API will be available at `http://localhost:4000/api`

To open Prisma Studio (database GUI):

```bash
pnpm --filter @ecommerce/api db:studio
```

---

## 3. Web App

```bash
# From the repo root
pnpm --filter @ecommerce/web dev
```

Web app will be available at `http://localhost:5173`

> The API must be running first. The web app connects to `http://localhost:4000/api`.

---

## 4. Mobile App (React Native / Expo)

### 4a. Start the Expo dev server

```bash
# From the repo root
pnpm --filter @ecommerce/mobile android   # Android emulator
pnpm --filter @ecommerce/mobile ios       # iOS simulator (Mac only)
pnpm --filter @ecommerce/mobile start     # Expo dev server (scan QR with Expo Go)
```

Or from inside `apps/mobile/`:

```bash
cd apps/mobile
npx expo start --android
```

### 4b. API URL configuration

The mobile app connects to the backend via `apps/mobile/src/lib/api-client.ts`.

| Environment | URL to use |
|------------|-----------|
| Android Emulator | `http://10.0.2.2:4000/api` (default) |
| iOS Simulator | `http://localhost:4000/api` |
| Physical device (Expo Go) | `http://<your-LAN-IP>:4000/api` |

To find your LAN IP on Windows: run `ipconfig` and look for IPv4 Address (e.g. `192.168.1.x`).

Change the `API_BASE_URL` constant in [apps/mobile/src/lib/api-client.ts](apps/mobile/src/lib/api-client.ts) to match your setup.

### 4c. Reloading in the emulator

| Action | How |
|--------|-----|
| Hot reload (code changes) | Automatic on file save (Metro Fast Refresh) |
| Force full reload | Press `r` in the Expo terminal |
| Clear cache & restart | `npx expo start --clear` (needed after config changes) |

---

## 5. Run Everything at Once

```bash
# From the repo root — starts API + Web in parallel (mobile must be started separately)
pnpm dev
```

> The `pnpm dev` command runs `turbo dev` which starts `api` and `web` together. Mobile is started separately with Expo.

---

## 6. Useful Commands

```bash
# Type checking across all packages
pnpm type-check

# Build all packages
pnpm build

# Clean all build artifacts
pnpm clean

# Open Prisma Studio (database GUI)
pnpm --filter @ecommerce/api db:studio

# Generate Prisma client after schema changes
pnpm --filter @ecommerce/api db:generate
```

---

## App Features

| Feature | Web | Mobile |
|---------|-----|--------|
| Browse products | ✅ No login required | ✅ No login required |
| Search products | ✅ | ✅ |
| Product detail | ✅ | ✅ |
| Add to cart | ✅ Login required | ✅ Login required |
| View cart | ✅ Login required | ✅ Login required |
| Checkout | ✅ Login required | ✅ Login required |
| Order history | ✅ Login required | ✅ Login required |
| Register / Login | ✅ | ✅ |
| Admin panel | ✅ Admin role required | — |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| API | Express, Prisma ORM, PostgreSQL, JWT auth, Zod validation |
| Web | React 19, Vite, TailwindCSS, TanStack Query, Zustand, React Router v7 |
| Mobile | React Native 0.76, Expo 52, React Navigation v6, TanStack Query, Zustand |
| Shared | TypeScript, pnpm workspaces, Turborepo |
