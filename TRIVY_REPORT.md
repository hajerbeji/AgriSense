# Trivy report

The local scan was executed against both backend and frontend images. It reported HIGH/CRITICAL findings in base-image/dependency layers. The exact final report must be regenerated after the Docker images are rebuilt:

```powershell
docker build -t agrisense-backend:local ./backend
docker build -t agrisense-frontend:local ./frontend
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:0.58.1 image --severity HIGH,CRITICAL --ignore-unfixed agrisense-backend:local
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:0.58.1 image --severity HIGH,CRITICAL --ignore-unfixed agrisense-frontend:local
```

CI is configured to fail on HIGH/CRITICAL findings. This document intentionally does not claim a clean scan until the commands are rerun after remediation.
