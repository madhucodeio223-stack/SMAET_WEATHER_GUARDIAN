# Smart Weather Guardian

A full-stack weather alert app that monitors local weather via Open-Meteo (free, no API key), sends SMS/WhatsApp alerts via Twilio, and provides a React dashboard with charts, forecasts, and admin tools.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/weather-guardian run dev` — run the frontend (port 26108)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + Recharts
- API: Express 5 + MongoDB (Mongoose) + JWT auth
- Weather: Open-Meteo (free, no key required)
- Alerts: Twilio SMS & WhatsApp
- Codegen: Orval (OpenAPI → React Query hooks + Zod schemas)

## Where things live

- `artifacts/weather-guardian/src/pages/` — all frontend pages
- `artifacts/weather-guardian/src/components/layout.tsx` — sidebar navigation
- `artifacts/api-server/src/routes/` — all API route handlers
- `artifacts/api-server/src/models/` — MongoDB models (User, WeatherHistory, Notification)
- `artifacts/api-server/src/lib/weather.ts` — Open-Meteo geocoding + forecast
- `artifacts/api-server/src/lib/twilio.ts` — SMS & WhatsApp helpers
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks (do not edit)
- `lib/api-spec/` — OpenAPI spec (source of truth for API contract)

## Architecture decisions

- First registered user automatically gets `isAdmin: true`
- JWT stored in `localStorage` as `wg_token`; custom-fetch.ts reads it for every API call
- Weather data cached in MongoDB (WeatherHistory) for history charts
- Cron jobs run every 15 min to refresh weather and dispatch alerts for opted-in users
- No Twilio Verify — auth is plain email/password with bcrypt + JWT

## Product

- Register/login with email+password
- Live current weather (temperature, humidity, wind, UV, air quality, rain probability)
- 7-day forecast with temperature range and rain probability charts
- SMS and WhatsApp alerts for configurable weather events (rain, heat, cold, storms, air quality, wind)
- Historical temperature charts
- Settings: city, phone number, notification channel toggles, alert category selection
- Admin panel: user list, notification analytics, recent activity

## Required secrets

- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — Secret for JWT signing
- `SESSION_SECRET` — Express session secret
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` — Twilio credentials

## User preferences

- No emojis in the UI
- Outfit font from Google Fonts
- Atmospheric blue/teal color theme (dark login, light dashboard)

## Gotchas

- Always run codegen after changing the OpenAPI spec: `pnpm --filter @workspace/api-spec run codegen`
- Do not call services directly on their ports — route through localhost:80 via the proxy
- Twilio WhatsApp requires the sender number to be enrolled in the WhatsApp Business API sandbox
