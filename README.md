# HACKAHOLICS-ZERO-COPY

Binary Transport Performance Observatory: a polished, frontend-only hackathon prototype comparing traditional JSON serialization with compact binary Protobuf transport.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Build the static site with `npm run build` and deploy the generated `frontend/dist` directory to Vercel, Netlify, GitHub Pages, or any static host.

## What the demo does

- Switches between deterministic simulated payload sizes, concurrency levels, and durations.
- Updates throughput, CPU, latency, payload, serialization, and inspector views from local TypeScript fixtures.
- Runs a 2.8 second local benchmark animation with progress, request counts, and terminal-style logs.
- Shows the same logical request as formatted JSON or a realistic protobuf wire-format hex sample.

There are no API calls, servers, databases, Docker services, protobuf compilation steps, random values, or real CPU measurements. Every performance number is intentionally labeled as simulated prototype data so the presentation remains honest and repeatable.

## Project structure

- `frontend/src/data/benchmarkData.ts` contains all deterministic benchmark fixtures.
- `frontend/src/main.tsx` contains the interactive dashboard and local simulation state.
- `frontend/src/style.css` contains the responsive observability UI.