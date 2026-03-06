# Event Manager Hub

A full-stack event management web application.

## Architecture

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Express.js (TypeScript) with session-based authentication via Passport.js
- **Database**: PostgreSQL via Drizzle ORM
- **Build Tool**: Vite (dev middleware mode in development)

## Project Structure

```
client/          - React frontend (Vite root)
  src/
    pages/       - Route pages
    components/  - UI components (shadcn/ui)
    hooks/       - Custom React hooks
    lib/         - Utilities
server/          - Express backend
  index.ts       - App entry point (serves on port 5000)
  routes.ts      - API route handlers
  db.ts          - Database connection (Drizzle + pg)
  storage.ts     - Data access layer
  vite.ts        - Vite dev middleware setup
shared/
  schema.ts      - Drizzle ORM schema (shared between client and server)
  routes.ts      - Shared route definitions
```

## Running the App

- **Dev**: `npm run dev` — runs Express + Vite on port 5000
- **Build**: `npm run build`
- **Start (prod)**: `npm run start`
- **DB push**: `npm run db:push`

## Key Notes

- The app runs on port 5000 (Express serves both API and Vite frontend)
- Authentication uses session-based login with passport-local
- DATABASE_URL must be set (Replit PostgreSQL is provisioned)
- Default admin credentials: admin / admin123
