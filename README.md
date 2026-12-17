# NihonMate 日本メイト

Japanese language and everyday-life companion for foreigners in Japan (Japanese / English / Burmese).
Built in phases; this README states exactly what works today.

## Status

| Phase | Scope | State |
|---|---|---|
| 1 | Repo, Docker Compose, PostgreSQL schema, JWT auth, React shell | **Done** (see "Verified" below) |
| 2 | Dictionary (JMdict/KANJIDIC2), translation service, vocabulary notebook | Planned |
| 3 | ML intent classification (SVM, Naive Bayes, Random Forest) + analytics | Planned |
| 4 | OCR scanner, voice translator | Planned |
| 5 | Map, geocoding, pedestrian routing | Planned |
| 6 | AI assistant, Kaiwa practice, dashboard stats, E2E tests, docs | Planned |

## Verified in Phase 1
- `database/migrations/V1__init_schema.sql` applies cleanly on PostgreSQL 16 (22 tables).
- Frontend: `npm run typecheck`, `npm test` (15 tests), `npm run build` pass.

## NOT yet verified
- **The Spring Boot backend has not been compiled or run.** The build sandbox could not reach Maven Central.
  Unit tests for `JwtService` and `AuthService` are written but have not been executed.
  Run `mvn test` locally first; send me any compile errors and I will fix them.
- Docker Compose has not been run (no Docker in the sandbox).
- Burmese and Japanese UI strings need a native-speaker review.

## Run locally
```bash
cp .env.example .env        # then set POSTGRES_PASSWORD and JWT_SECRET (openssl rand -base64 48)
docker compose up --build   # PostgreSQL :5432, backend :8080 (Swagger at /swagger-ui.html)
cd frontend && npm install && npm run dev   # http://localhost:5173
```
Without Docker: create a PostgreSQL DB, export the variables in `.env.example` (plus `DB_URL`, `DB_USER`, `DB_PASSWORD`), run `cd backend && mvn spring-boot:run`.

## Layout
`frontend/` React + Vite + Tailwind · `backend/` Spring Boot 3 · `database/migrations/` Flyway SQL (shared with the backend build) · `ai-services/` FastAPI (Phase 2+).
