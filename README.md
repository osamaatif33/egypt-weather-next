# Egypt Weather Now

Live weather and air quality for Egyptian cities, built to show the parts of Next.js that matter in production.

## What it uses

- **App Router with TypeScript** and React server components: every reading is fetched on the server, so the HTML arrives with data in it.
- **Incremental static regeneration**: the home page and each city page are static and revalidate every 15 minutes (`export const revalidate = 900`), which keeps them fast without stale weather.
- **Pre-rendered dynamic routes**: `app/city/[slug]/page.tsx` builds a page per city with `generateStaticParams`, plus `generateMetadata` for per-city titles.
- **A route handler**: `app/api/search/route.ts` proxies the Open-Meteo geocoding API with its own one hour cache and error handling.
- **One client component**: the search box (`components/SearchBox.tsx`) is the only part that ships JavaScript beyond React itself.

## Data

Open-Meteo forecast, air quality and geocoding APIs. No API key, no database.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
npm start
```
