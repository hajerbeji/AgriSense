# Security

Passwords are bcrypt-hashed, JWT secrets come from environment variables, DTO validation rejects unknown/invalid fields, Helmet and throttling are enabled, and MySQL is not exposed by the production compose profile. Tenant isolation is server-side and role guards protect sensitive actions. Logs omit passwords and tokens.

 Refresh tokens are single-use: `/auth/refresh` revokes the presented token and returns a replacement token in the same transaction. Logout revokes the presented token. Production still requires a managed secret store, HTTPS termination, device credentials/mTLS, WAF and external vulnerability scanning.

Local Trivy scanning was executed against both Docker images and reported HIGH/CRITICAL findings in base-image/dependency layers. The CI workflow is configured to fail on HIGH/CRITICAL findings; the findings must be reviewed before public deployment.

If MySQL is unavailable, startup retries and the health endpoint remains unhealthy; the API does not silently switch to an in-memory database. If SSE is unavailable, Angular retries the stream after five seconds and continues to show the last loaded state. If a sensor is offline, the device status becomes `OFFLINE` and the missing-reading monitor can create an incident; no physical irrigation command is issued.
