# OpenAPI evidence

`openapi.json` is versioned in the repository. The authoritative export command is:

```powershell
node scripts/export-openapi.mjs
```

It fetches `/api/docs-json` from the running API and overwrites the file with the live Swagger document. CI runs the same export and uploads the generated file as an artifact. A final live export must still be executed on the owner's running environment before submission.
