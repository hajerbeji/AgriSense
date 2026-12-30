# API

Swagger is served at `/api/docs`; JSON is `/api/docs-json`. Auth uses `POST /api/v1/auth/login` and Bearer JWT. Main resources are `/api/v1/dashboard`, `/api/v1/readings`, `/api/v1/devices`, `/api/v1/rules`, `/api/v1/incidents`, `/api/v1/analytics/export` and `/api/v1/audit`.

Example:

```bash
curl -X POST http://localhost:3000/api/v1/auth/login -H "content-type: application/json" -d '{"email":"manager@agrisense.local","password":"Demo123!"}'
curl http://localhost:3000/api/v1/dashboard -H "authorization: Bearer <token>"
```

Errors use `{ statusCode, message, error, path, timestamp }`; validation returns HTTP 400, unauthenticated requests 401, cross-tenant or insufficient-role requests 403, and missing resources 404.
