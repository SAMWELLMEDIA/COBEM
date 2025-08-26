# COBEM Logistics Backend

Tech: Node.js, TypeScript, Express, Prisma, SQLite (dev)

## Setup

1. Install deps

```
npm install
```

2. Environment

```
cp .env.example .env
```

3. DB (dev uses SQLite)

```
npx prisma migrate dev --name init
npx prisma generate
```

4. Run

```
npm run dev
```

Server on http://localhost:3000

## Endpoints

- Auth
  - POST /api/auth/signup
  - POST /api/auth/login
- Customers
  - GET/POST /api/customers
  - GET/PUT/DELETE /api/customers/:id
- Drivers
  - GET/POST /api/drivers
  - GET/PUT/DELETE /api/drivers/:id
- Vehicles
  - GET/POST /api/vehicles
  - GET/PUT/DELETE /api/vehicles/:id
- Shipments
  - GET/POST /api/shipments
  - GET /api/shipments/:id
  - POST /api/shipments/:id/assign
  - POST /api/shipments/:id/status
  - POST /api/shipments/:id/track

Health: GET /health

## Notes
- For production, switch Prisma datasource to PostgreSQL and set `DATABASE_URL`.
- JWT secret should be strong in production.