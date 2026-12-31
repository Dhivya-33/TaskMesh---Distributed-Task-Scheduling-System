# TaskMesh dashboard

## Start locally

1. Start the TaskMesh Spring Boot backend on `http://localhost:8080`.
2. From this directory, install packages and start Vite:

   ```powershell
   npm install
   npm run dev
   ```

3. Open the local URL printed by Vite (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to `http://localhost:8080`.

To use another API origin, copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to that origin. A deployed frontend served from a separate origin needs the backend deployment to allow that origin through its CORS configuration.

## Production build

```powershell
npm run build
npm run preview
```

The dashboard integrates with `POST /api/jobs`, `GET /api/jobs`, `GET /api/jobs/{id}`, `GET /api/jobs/status/{status}`, and `DELETE /api/jobs/{id}`. Pagination uses the Spring Data `Page` response. Overview totals use `totalElements` from the all-jobs and per-status page responses.

The backend does not expose job search or worker inventory/heartbeat endpoints. Job text search is limited to the currently loaded page. The Workers view groups currently running job records by `workerId`; idle workers and worker health are not shown.
