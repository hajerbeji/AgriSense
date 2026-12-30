# MySQL verification report

The repository now contains executable checks, but the final numeric report must be produced against a reachable clean MySQL instance:

```powershell
npm run mysql:performance
npm run mysql:retention
```

The first command writes `artifacts/mysql-performance-report.json` with index metadata and an `EXPLAIN FORMAT=JSON` plan. The second inserts a temporary telemetry older than the configured retention period, runs the retention deletion and asserts that exactly that row was removed. No result is recorded here until those commands are executed against the final database.

The current report confirms retention success. Its plan still shows `access_type: ALL` on `readings`, which means the new migration was not yet applied to the running backend image when the report was generated. Rebuild the backend so the migration runner applies `002_operational_indexes.sql`, then regenerate this report and verify that the plan uses the organization/time index.
