# AgriSense

AgriSense is a multi-tenant GreenTech platform for environmental monitoring and explainable irrigation decisions. It uses Angular/TypeScript, NestJS/TypeScript, MySQL, REST/OpenAPI, Server-Sent Events, Docker and GitHub Actions.

## Local launch

Prerequisites: Node.js 20+, Docker Desktop and Git.

```bash
copy .env.example .env
docker compose up --build
```

Open `http://localhost:4200`. API and Swagger: `http://localhost:3000/api` and `http://localhost:3000/api/docs`.

Authenticated paths use Angular Router guards. The dashboard consumes the NestJS SSE stream with automatic reconnection, while REST polling remains a fallback when SSE is unavailable.

Without Docker, run `npm install`, `npm run install:all`, start MySQL, then `npm run dev`. The backend auto-creates the schema and seeds synthetic demo data on an empty database.

Demo accounts: `admin@agrisense.local / Demo123!`, `manager@agrisense.local / Demo123!`, `operator@agrisense.local / Demo123!`.

## Repository guide

- [HOW_TO_USE.md](HOW_TO_USE.md) - role-based demo flows.
- [ARCHITECTURE.md](ARCHITECTURE.md) - boundaries and data flows.
- [DATABASE.md](DATABASE.md) - entities, constraints and indexes.
- [API.md](API.md) - API conventions and examples.
- [SECURITY.md](SECURITY.md) - threat model and controls.
- [DEPLOYMENT.md](DEPLOYMENT.md) - Docker/cloud deployment checklist.
- [TESTING.md](TESTING.md) - test strategy and evidence commands.
- [AI_USAGE.md](AI_USAGE.md) - transparent AI disclosure.
- [LIMITATIONS.md](LIMITATIONS.md) - honest implementation status.

All readings are synthetic. The simulator generates normal, abnormal and disconnected sensor states; it never controls physical irrigation equipment.
