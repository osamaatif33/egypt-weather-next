# Egypt Weather Now

Live weather and air quality for Egyptian cities, built with the Next.js App Router in TypeScript.

Live: https://egypt-weather-next.pages.dev

## How it is built

- **App Router + TypeScript, React server components.** Every reading is fetched on the server, so the HTML arrives with the data already in it. The only client component is the search box.
- **Static generation.** `next build` exports the whole site (`output: 'export'`). The home page and every city page are rendered at build time, and the city pages come from `generateStaticParams` in `app/city/[slug]/page.tsx`, with `generateMetadata` giving each city its own title.
- **One client component.** `components/SearchBox.tsx` calls the Open-Meteo geocoding API straight from the browser and lists the matches.
- **No API keys, no database.** Open-Meteo forecast, air quality and geocoding.

The site is deployed on Cloudflare Pages as a direct upload of the exported `out/` directory, so it is rebuilt and re-uploaded on each deploy.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

The static site lands in `out/`.
