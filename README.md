# Lexenlogos — AI-Powered Writing Companion

A minimalist, intelligent writing platform built with React, Tiptap, and Node.js.

## Architecture

```
lexenlogos/
├── web/       → React + Tiptap (main writer app)
├── api/       → Express + Prisma (backend API)
├── admin/     → React (admin dashboard)
└── packages/
    └── shared/  → Shared types, schemas, constants
```

## Prerequisites

- **Node.js** 20+
- **Docker** (for PostgreSQL)

## Quick Start

### 1. Start the database

```bash
docker compose up -d
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment

```bash
cp .env.example api/.env
```

Edit `api/.env` with your values (defaults work for local development).

### 4. Run database migrations

```bash
npm run db:migrate:dev
```

### 5. Seed the database (optional)

```bash
npm run db:seed
```

Creates a dev user (`dev@lexenlogos.local` / `devpassword`) and a sample document.

### 6. Start development servers

```bash
npm run dev
```

This starts both the API (port 3001) and web app (port 5173) concurrently.

- **Web app**: http://localhost:5173
- **API**: http://localhost:3001
- **Swagger docs**: http://localhost:3001/api/docs
- **Admin**: `npm run dev:admin` → http://localhost:5174

## Development Login

In development mode, you can:
- Use the **"Dev Login"** button on the login page
- Or register with any email/password
- Or use the seeded account: `dev@lexenlogos.local` / `devpassword`

Google OAuth requires setting `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the `.env` file.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start API + web in parallel |
| `npm run dev:api` | Start API only |
| `npm run dev:web` | Start web app only |
| `npm run dev:admin` | Start admin dashboard |
| `npm run build` | Build all packages |
| `npm run db:migrate:dev` | Create/apply migrations (dev) |
| `npm run db:migrate` | Apply migrations (production) |
| `npm run db:seed` | Seed database |
| `npm run db:studio` | Open Prisma Studio |

## Tech Stack

- **Frontend**: React 18, Vite, Tiptap 2, Tailwind CSS, Zustand, React Router
- **Backend**: Express.js, TypeScript, Prisma ORM, PostgreSQL
- **Auth**: JWT + Google OAuth 2.0
- **Docs**: Swagger/OpenAPI 3.0

See [SPEC.md](./SPEC.md) for the full product specification.
