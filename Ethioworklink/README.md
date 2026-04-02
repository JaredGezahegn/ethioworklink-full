# EthioWorkLink Backend

Express + TypeScript backend for EthioWorkLink.

## What is included

- Firebase ID token verification with `firebase-admin`
- Protected user profile endpoint
- PostgreSQL connection, schema bootstrap, and demo seed data
- CORS, security headers, and request logging

## Setup

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create backend env file:
   ```bash
   copy .env.example .env
   ```
3. Fill in Firebase service account values and PostgreSQL URL in `backend/.env`.
4. Run backend:
   ```bash
   npm run dev
   ```

## API endpoints

- `GET /` simple server message
- `GET /api/health` health check
- `GET /api/users/me` protected route, requires `Authorization: Bearer <firebase-id-token>`
- `GET /api/services` list seeded services from PostgreSQL
- `GET /api/services/requests` list service requests
- `POST /api/services/requests` create service request (protected)

## Notes

- Database code lives under `backend/src/postgres/`.
- On startup, the backend creates the `services` and `service_requests` tables if they do not exist and inserts demo rows with `ON CONFLICT DO NOTHING`.
