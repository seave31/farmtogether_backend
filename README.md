# farmtogether_backend

Express and PostgreSQL API for FarmTogether.

## Setup

1. `npm install`
2. If there is no `.env`, copy `.env.example` to `.env` and fill in `JWT_SECRET`.
3. Put your PostgreSQL password in `DATABASE_URL`.
4. `npm run db:migrate` creates the database and tables.
5. `npm run dev`

To run the tests, set `TEST_DATABASE_URL` to a separate database, create its
tables with `npm run db:deploy` (with `DATABASE_URL` pointing to it), then run
`npm test`.

## Architecture: Controller + Service + Repository + DTO

A request flows down the layers; each layer only calls the one below it.

```
route → middleware → controller → service → repository → database (Prisma)
                         ↓
                        DTO
```

| Layer | Folder | Job |
|---|---|---|
| Routes | `src/routes/` | Map each URL to its middleware and controller. No logic. |
| Middleware | `src/middleware/` | Rate limiting, login check, body validation, error handling. |
| Controller | `src/controllers/` | Read the request, call a service, send the response through a DTO. |
| Service | `src/services/` | Business rules (passwords, tokens, account status). No HTTP, no database queries. |
| Repository | `src/repositories/` | The only code that queries the database. Functions accept a transaction. |
| Model | `prisma/schema.prisma` | Tables and relations; Prisma generates the client from it. |
| DTO | `src/dtos/` | The JSON shape the mobile app receives (never `passwordHash`). |

To add a feature, for example farms: `farm.repository.js` → `farm.service.js` →
`farm.controller.js` → `farm.dto.js` → `farm.routes.js`, then mount the router in `src/app.js`.

## Endpoints (`/api/v1`)

| Method | Path | Body |
|---|---|---|
| POST | `/auth/register` | `fullName`, `phone`, `password`, optional `email`, `language` |
| POST | `/auth/login` | `phone`, `password` |
| POST | `/auth/refresh` | `refreshToken` |
| POST | `/auth/logout` | `refreshToken` |
| GET | `/users/me` | |
| PATCH | `/users/me` | any profile fields; `interests` replaces the whole list |
| PUT | `/users/me/password` | `currentPassword`, `newPassword` |
| DELETE | `/users/me` | `password` |

`/users` routes need the header `Authorization: Bearer <accessToken>`.

Success: `{ "data": ... }`. Error: `{ "error": { "code", "message", "fields" } }`.
