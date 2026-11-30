# API Pulse Frontend

React + Vite dashboard for the API Pulse backend starter.

## Run
1. Extract this project.
2. `npm install`
3. Copy `.env.example` to `.env`.
4. `npm run dev`
5. Open `http://localhost:5173`.

Backend must be running at `http://localhost:5001` by default.

## Implemented UI
- Register and login
- Project list and create project
- Create project ingestion API key (shown once)
- Project overview with last-24-hour request/error/average-latency cards
- Recent ingested events table
- Responsive sidebar and mobile layout

This UI is wired to the starter backend routes. The dashboard only shows telemetry after the backend receives JSON events at `POST /api/v1/ingest/events`. It does not display Jaeger traces yet.


## Analytics dashboard update (v1.1.0)

The project overview now displays:
- 24-hour request counts, 4xx/5xx error counts and rate, average latency, slow request count.
- P50/P95/P99 latency cards.
- Per-endpoint request, error, slow-request, average and percentile metrics.
- HTTP status-class and method breakdowns.
- Recent slow requests and recent event stream.

Percentiles and breakdown charts use the bounded latest sample returned by the backend. The dashboard displays the backend's `percentileInfo` explanation so sample-based percentiles are not mistaken for exact full-history values.

Set `VITE_API_BASE_URL=http://localhost:5001/api` in `.env` when using the local backend.


## End-to-end SDK test

Start the API Pulse backend first, then start this Vite app. Register, create a project, and generate its ingestion key. Install the locally extracted `@apipulse/node` SDK in the Node/Express application you want to monitor, configure its server-side `.env` with `APIPULSE_API_KEY` and `APIPULSE_ENDPOINT=http://localhost:5001`, and initialize `initApiPulse(app, options)` before registering routes. Generate traffic and refresh the project dashboard.

See `SDK-TESTING.md` in the backend ZIP for the complete Windows PowerShell walkthrough and troubleshooting.
