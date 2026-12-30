# Deployment

The supplied Compose file is the reproducible local environment. For a cloud deployment, build and publish `backend` and `frontend` images from the protected `main` branch, run MySQL as a managed persistent service, inject `DATABASE_URL` and a random `JWT_SECRET`, put HTTPS behind the provider's ingress, and run `/api/health` smoke checks after deployment. Keep the previous image tag for rollback.

`docker-compose.production.example.yml` is the production template. Set `REGISTRY`, `IMAGE_TAG`, `DATABASE_URL`, `JWT_SECRET` and `FRONTEND_URL` in the deployment environment. Never enable `TYPEORM_SYNCHRONIZE` in production; set `RUN_MIGRATIONS=true` so the versioned migration runner applies `001_initial.sql`, `002_operational_indexes.sql` and `003_readings_organization_time.sql`. Roll back by restoring the previous `IMAGE_TAG` and database backup.

The backend also supports `RUN_MIGRATIONS=true`. When enabled, it applies the versioned SQL baseline before NestJS starts and logs the migration result. Keep `TYPEORM_SYNCHRONIZE=false` in the same environment.
Production migration connections require `DB_SSL=true`; local Compose explicitly uses `NODE_ENV=development` with the local MySQL container.

Before production, replace the frontend `ApiService.api` local URL with the HTTPS API URL (or move it to an Angular environment variable), set `CORS_ORIGIN` to the frontend domain, set a strong `JWT_SECRET`, and set `MISSING_READING_AFTER_MS` for the expected telemetry interval.

GitHub Actions in `.github/workflows/ci.yml` runs lint, tests and builds. Cloud provider credentials, registry URL, domain and DNS are intentionally not committed; they are the values the project owner must provide.
