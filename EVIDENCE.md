# Verification evidence register

This file separates observed results from checks that still require the owner's environment.

## Observed locally

- Backend: 31 automated tests passed.
- Coverage: 90.37% statements, 53.84% branches, 61.29% functions and 100% lines. See [COVERAGE.md](COVERAGE.md).
- Frontend contract checks passed for guards, JWT refresh, SSE and decimal formatting.
- Backend and frontend builds passed.
- ESLint passed.
- Secret scan passed with 0 secrets found across 82 tracked files.
- Existing local load evidence: 100 concurrent dashboard requests, 0 errors, p50 524.84 ms, p95 538.73 ms, maximum 539.73 ms and 176.84 requests/second. This is local evidence only.
- Local recovery evidence: after the MySQL migration connection correction, `/api/health` returned HTTP 200 after rebuilding.

## Pending owner execution

- Final live OpenAPI export from the running server.
- `npm run mysql:retention` and `npm run mysql:performance` against the final clean MySQL database.
- `npm run recovery:test` with Docker Desktop.
- Playwright E2E and responsive screenshots at 360, 768 and 1280 px.
- Final Trivy reports after image rebuild and remediation of HIGH/CRITICAL findings.
- GitHub Actions run link and retained logs.

No pending item is reported as passed without an execution result.
