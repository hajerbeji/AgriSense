# Manual acceptance test

Start Docker Desktop, then run:

```bash
docker compose up --build
```

Open `http://localhost:4200` and use `manager@agrisense.local / Demo123!`.

1. Overview: confirm that 21 devices are seeded, readings appear, and the dashboard refreshes without a page reload.
2. Live monitoring: confirm online/offline status and changing moisture values.
3. Incidents: wait for simulated abnormal readings. Confirm an incident appears, acknowledge it, then resolve it. Refresh and confirm the history remains.
4. Rules: change a rule severity or disable it. Confirm the setting persists after refresh and affects future incidents.
5. Analytics: open the historical view, confirm the chart uses stored readings, then export CSV and open the downloaded file.
6. Farms and zones: confirm Sunrise Farm and its three zones are listed. As Manager, create a farm and refresh.
7. Role checks: log out and use `operator@agrisense.local / Demo123!`; verify rules cannot be edited and the Add farm action is absent. Use `admin@agrisense.local / Demo123!`; verify Audit trail is visible.
8. Failure behavior: stop the simulator with `SIMULATOR_ENABLED=false`, wait longer than `MISSING_READING_AFTER_MS`, and confirm a missing-reading incident is generated.
9. API: open `http://localhost:3000/api/docs`, authenticate with the login response Bearer token, and verify the endpoint groups.

Expected behavior: all timestamps are synthetic, recommendations are advisory, and savings are never reported as measured savings.
