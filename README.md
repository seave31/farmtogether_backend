# farmtogether_backend

Express and PostgreSQL API for FarmTogether.

## Setup

1. `npm install`
2. If there is no `.env`, copy `.env.example` to `.env` and fill in `JWT_SECRET`.
3. Put your PostgreSQL password in `DATABASE_URL`.
4. `npm run db:migrate` creates the database and tables.
5. `npm run db:seed` adds the built-in money categories and the starter crop list.
6. `npm run dev`

To run the tests, set `TEST_DATABASE_URL` to a separate database, create its
tables with `npm run db:deploy` (with `DATABASE_URL` pointing to it), then run
`npm test`. Seeding the test database is optional.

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
| Middleware | `src/middleware/` | Rate limiting, login and admin checks, body/query validation, ID checks, error handling. |
| Validators | `src/validators/` | Zod schemas: what each request may contain. |
| Controller | `src/controllers/` | Read the request, call a service, send the response through a DTO. |
| Service | `src/services/` | Business rules (who may do what, linked records, totals). No HTTP, no database queries. |
| Repository | `src/repositories/` | The only code that queries the database. Functions accept a transaction. |
| Model | `prisma/schema.prisma` | Tables and relations; Prisma generates the client from it. |
| DTO | `src/dtos/` | The JSON shape the mobile app receives (never `passwordHash`). |

To add a feature, for example farms: `farm.repository.js` → `farm.service.js` →
`farm.controller.js` → `farm.dto.js` → `farm.routes.js`, then mount the router in `src/app.js`.

## Endpoints (`/api/v1`)

Every route except `/auth/*` needs the header `Authorization: Bearer <accessToken>`.

Success: `{ "data": ... }`; lists that page add `"nextCursor"` (pass it back as `?cursor=`, with `?limit=` up to 100).
Error: `{ "error": { "code", "message", "fields" } }`. Dates are `"YYYY-MM-DD"`.

**Privacy:** farms and everything on them (plots, plantings, animals, transactions) are seen only by
their owner; someone else's ID answers 404. The community is shared by all logged-in users.

### Account

| Method | Path | Body or query |
|---|---|---|
| POST | `/auth/register` | `fullName`, `phone`, `password`, optional `email`, `language` |
| POST | `/auth/login` | `phone`, `password` |
| POST | `/auth/refresh` | `refreshToken` |
| POST | `/auth/logout` | `refreshToken` |
| GET | `/users/me` | |
| PATCH | `/users/me` | any profile fields; `interests` replaces the whole list |
| PUT | `/users/me/password` | `currentPassword`, `newPassword` |
| DELETE | `/users/me` | `password` |

### Farms and plots

| Method | Path | Body or query |
|---|---|---|
| GET / POST | `/farms` | `name`, `province`, optional `areaHa`, `latitude`, `longitude` |
| GET / PATCH / DELETE | `/farms/:farmId` | deleting removes everything on the farm |
| GET / POST | `/farms/:farmId/plots` | `name`, optional `areaHa`, `soilType` |
| GET / PATCH / DELETE | `/plots/:plotId` | |

### Crops

| Method | Path | Body or query |
|---|---|---|
| GET | `/crops` | `?q=`, `?category=rice\|vegetable\|fruit\|other` |
| POST, PATCH, DELETE | `/crops`, `/crops/:cropId` | admins only: `nameEn`, `nameKm`, `category`, optional `growDays` |
| GET | `/farms/:farmId/plantings` | `?plotId=`, `?status=growing\|harvested\|failed` |
| POST | `/plots/:plotId/plantings` | `cropId`, `plantedOn`, optional `harvestDue` (default: plantedOn + crop's growDays), `status` |
| GET / PATCH / DELETE | `/plantings/:plantingId` | GET adds activities, harvests and `money` totals |
| GET / POST | `/plantings/:plantingId/activities` | `type` (water, fertilize, spray, weed, other), `doneOn`, optional `notes` |
| PATCH / DELETE | `/activities/:activityId` | |
| GET / POST | `/plantings/:plantingId/harvests` | `harvestedOn`, `quantity`, `unit` (kg, ton) |
| PATCH / DELETE | `/harvests/:harvestId` | |

### Livestock

| Method | Path | Body or query |
|---|---|---|
| GET / POST | `/farms/:farmId/animals` | `species`, optional `breed`, `tag`, `quantity` (default 1; more for a flock), `sex`, `bornOn`, `status` |
| GET / PATCH / DELETE | `/animals/:animalId` | GET adds `money` totals |
| GET | `/farms/:farmId/health-due` | `?days=14`: vaccines and checkups due soon, overdue included |
| GET / POST | `/animals/:animalId/health-records` | `type` (vaccine, treatment, checkup), `doneOn`, optional `nextDue`, `notes` |
| PATCH / DELETE | `/health-records/:recordId` | |
| GET / POST | `/animals/:animalId/production-logs` | `type` (eggs, milk, weight), `quantity`, `unit`, `loggedOn` |
| PATCH / DELETE | `/production-logs/:logId` | |

### Money

| Method | Path | Body or query |
|---|---|---|
| GET / POST | `/categories` | built-in ones plus your own; POST `name`, `type` (income, expense) |
| PATCH / DELETE | `/categories/:categoryId` | your own only; one in use cannot be deleted (409) |
| GET | `/farms/:farmId/transactions` | `?from=&to=&type=&categoryId=&plantingId=&animalId=`, paged |
| POST | `/farms/:farmId/transactions` | `categoryId`, `amount`, `currency` (KHR, USD), `occurredOn`, optional `plantingId`, `animalId`, `note`. The type comes from the category. |
| GET / PATCH / DELETE | `/transactions/:transactionId` | |
| GET | `/farms/:farmId/summary` | `?from=&to=&plantingId=&animalId=`: income, expense and profit per currency, and totals per category |

### Community (Q&A)

| Method | Path | Body or query |
|---|---|---|
| GET | `/questions` | `?q=&tag=&authorId=&status=`, paged, newest first |
| POST | `/questions` | `title`, `body`, optional `tags` (up to 5), `images` (up to 4 URLs) |
| GET / PATCH / DELETE | `/questions/:questionId` | GET has answers (accepted first, then by score) and comments. PATCH: author; also `status: closed`. DELETE: author or admin |
| PUT | `/questions/:questionId/vote` | `value`: 1, -1, or 0 to take it back. Not on your own post |
| POST | `/questions/:questionId/answers` | `body`, optional `images`; not on a closed question |
| PATCH / DELETE | `/answers/:answerId` | |
| POST / DELETE | `/answers/:answerId/accept` | the person who asked marks (or unmarks) the best answer |
| PUT | `/answers/:answerId/vote` | `value`: 1, -1 or 0 |
| POST | `/answers/:answerId/comments` | `body` |
| PATCH / DELETE | `/comments/:commentId` | |
| GET | `/tags` | `?q=`: most used tags first |
