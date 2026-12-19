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
