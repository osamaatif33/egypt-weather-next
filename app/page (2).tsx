import Link from 'next/link';
import { getAllSnapshots, describe, aqiLabel } from '@/lib/weather';
import SearchBox from '@/components/SearchBox';

export const revalidate = 900;

export default async function HomePage() {
  const rows = await getAllSnapshots();
  const hottest = rows
    .filter((r) => r.snapshot)
    .sort((a, b) => b.snapshot!.current.temperature - a.snapshot!.current.temperature)[0];

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Live now</p>
        <h1>
          Weather and air quality
          <br />
          across Egypt.
        </h1>
        <p className="lede">
          Every card below is a server component reading live data from Open-Meteo. The page is
          cached and rebuilt every 15 minutes, so it opens fast without showing stale weather.
        </p>
        <SearchBox />
        {hottest?.snapshot && (
          <p className="note">
            Hottest right now: {hottest.city.name} at {Math.round(hottest.snapshot.current.temperature)}°C
          </p>
        )}
      </section>

      <section className="grid">
        {rows.map(({ city, snapshot }) => {
          const weather = snapshot ? describe(snapshot.current.code) : null;
          const air = aqiLabel(snapshot?.air.europeanAqi ?? null);
          return (
            <Link className="card" key={city.slug} href={`/city/${city.slug}`}>
              <div className="card-top">
                <div>
                  <h2>{city.name}</h2>
                  <p className="region">{city.region}</p>
                </div>
                <span className="icon" aria-hidden>
                  {weather?.icon ?? '—'}
                </span>
              </div>
              <p className="temp">{snapshot ? `${Math.round(snapshot.current.temperature)}°C` : 'No data'}</p>
              <p className="label">{weather?.label ?? 'Open-Meteo did not answer'}</p>
              <div className="row">
                <span className={`pill ${air.tone}`}>Air: {air.label}</span>
                {snapshot && <span className="pill">Humidity {Math.round(snapshot.current.humidity)}%</span>}
              </div>
            </Link>
          );
        })}
      </section>
    </>
  );
}
