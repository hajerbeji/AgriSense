# How to use AgriSense

1. Log in with one of the demo accounts shown in `README.md`.
2. The dashboard shows live device connectivity, the latest environmental readings, open incidents and an explainable irrigation recommendation.
3. Managers can open Rules to change thresholds and cooldowns, acknowledge/assign/resolve incidents, and export Analytics as CSV.
4. Administrators can inspect the Audit page and manage tenant resources through the API.
5. The simulator starts with Docker and emits readings for 20 virtual sensors across three zones. Set `SIMULATOR_ENABLED=false` to stop it.

The demo data is regenerated only when the database is empty. Restarting the containers preserves historical readings through the `mysql_data` volume.
