# Architecture

```mermaid
flowchart LR
  UI[Angular responsive dashboard] -->|JWT REST + SSE| API[NestJS API]
  SIM[Sensor simulator] -->|validated telemetry| API
  API --> DB[(MySQL persistent storage)]
  API --> RULES[Rule engine]
  RULES --> INCIDENTS[Alerts and incidents]
  API --> AUDIT[Audit trail]
```

The API is the security boundary: every tenant-owned query is scoped by `organizationId` from the authenticated user, never from a client-supplied organization. Telemetry validation and rule evaluation run in one service transaction boundary. SSE broadcasts only events belonging to the requesting organization.

Rejected alternatives: a browser-only mock was rejected because it cannot prove persistence or tenant isolation; direct device-to-MySQL access was rejected because it exposes credentials and bypasses validation. The next scale step is a queue-backed ingestion worker and Redis pub/sub for multiple API replicas.
