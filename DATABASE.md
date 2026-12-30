# Database

Core tables: organizations, users, farms, zones, crops, devices, readings, rules, incidents, recommendations and audit_logs. Foreign keys preserve ownership; indexes cover `(device_id, recorded_at)`, `(organization_id, status)`, and `(zone_id, recorded_at)`. Readings are immutable; late readings are stored but do not replace the latest reading. Duplicate readings are ignored by a device/timestamp/value fingerprint.

```mermaid
erDiagram
 ORGANIZATIONS ||--o{ USERS : has
 ORGANIZATIONS ||--o{ FARMS : owns
 FARMS ||--o{ ZONES : contains
 ZONES ||--o{ DEVICES : hosts
 DEVICES ||--o{ READINGS : emits
 ORGANIZATIONS ||--o{ RULES : configures
 RULES ||--o{ INCIDENTS : triggers
 DEVICES ||--o{ INCIDENTS : affects
 USERS ||--o{ AUDIT_LOGS : performs
```

MySQL is persistent in Compose. Production uses the migration runner with `TYPEORM_SYNCHRONIZE=false`; the runner records applied files in `schema_migrations` and applies them in filename order. The current versioned migrations are `001_initial.sql`, `002_operational_indexes.sql` and `003_readings_organization_time.sql`. A duplicate-index error is tolerated only when replaying an already-existing index; other migration errors stop startup.

Transaction boundaries: telemetry persistence updates the reading and device snapshot in one transaction; organization/user/rule/incident/recommendation mutations write the business row and its audit/history row in one transaction. Read-only list and analytics queries do not require transactions. Retention is a scheduled delete of readings older than `TELEMETRY_RETENTION_DAYS` (default 365); late readings are retained and do not replace the device latest snapshot.

The verification scripts produce real reports when run against MySQL: `node scripts/mysql-performance-report.mjs` writes `artifacts/mysql-performance-report.json`, and `node scripts/mysql-retention-test.mjs` inserts and removes a temporary old reading and asserts the retention result. These scripts intentionally fail when no reachable MySQL database or device fixture exists; no results are fabricated.
