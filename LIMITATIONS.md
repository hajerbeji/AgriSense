# Limitations

The local solution supports synthetic demonstration workflows, but the following limitations remain until the owner executes the final environment checks:

- cloud URL, managed MySQL, registry, DNS/HTTPS certificate and CI secrets are not part of the repository;
- Playwright browser E2E and responsive screenshots require a browser installation and a running application;
- MySQL performance and retention reports require a reachable clean MySQL instance;
- the local Trivy scan reported HIGH/CRITICAL findings in base/dependency layers, so production deployment must wait for remediation or an explicitly accepted risk;
- simulator data is synthetic and must not be presented as field measurements;
- resource-efficiency savings are estimates based on the documented synthetic baseline, not measured savings;
- the 3–5 minute demonstration video and final cloud smoke/rollback evidence must be supplied by the owner.
