import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { cities, findCity } from '@/lib/cities';
import { getSnapshot, describe, aqiLabel, REVALIDATE_SECONDS } from '@/lib/weather';

export const revalidate = 900;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return cities.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const city = findCity(params.slug);
  if (!city) return { title: 'City not found' };
  return {
    title: `${city.name} weather — Egypt Weather Now`,
    description: `Live temperature, hourly forecast and air quality for ${city.name}, ${city.region}.`,
  };
}

function hourLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
}

export default async function CityPage({ params }: { params: Params }) {
  const city = findCity(params.slug);
  if (!city) notFound();

  const snapshot = await getSnapshot(city);
  if (!snapshot) {
    return (
      <section className="hero">
        <h1>{city.name}</h1>
        <p className="lede">Open-Meteo did not answer for this city. Try again in a minute.</p>
        <Link className="back" href="/">
          ← All cities
        </Link>
      </section>
    );
  }

  const weather = describe(snapshot.current.code);
  const air = aqiLabel(snapshot.air.europeanAqi);
  const updated = new Date(snapshot.current.updatedAt).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Cairo',
  });

  return (
    <>
      <section className="detail">
        <Link className="back" href="/">
          ← All cities
        </Link>
        <div className="detail-head">
          <div>
            <h1>{city.name}</h1>
            <p className="region">
              {city.region} · <span lang="ar">{city.nameAr}</span>
            </p>
          </div>
          <span className="icon big" aria-hidden>
            {weather.icon}
          </span>
        </div>

        <p className="temp big">{Math.round(snapshot.current.temperature)}°C</p>
        <p className="label">
          {weather.label} · feels like {Math.round(snapshot.current.feelsLike)}°C
        </p>

        <div className="stats">
          <div>
            <span>Humidity</span>
            <strong>{Math.round(snapshot.current.humidity)}%</strong>
          </div>
          <div>
            <span>Wind</span>
            <strong>{Math.round(snapshot.current.wind)} km/h</strong>
          </div>
          <div>
            <span>Air quality</span>
            <strong className={air.tone}>{air.label}</strong>
          </div>
          <div>
            <span>PM2.5</span>
            <strong>{snapshot.air.pm25 != null ? `${Math.round(snapshot.air.pm25)} µg/m³` : '—'}</strong>
          </div>
        </div>

        <h2 className="section-title">Next hours</h2>
        <ol className="hours">
          {snapshot.hours.map((h) => (
            <li key={h.time}>
              <span>{hourLabel(h.time)}</span>
              <span aria-hidden>{describe(h.code).icon}</span>
              <strong>{Math.round(h.temperature)}°</strong>
            </li>
          ))}
        </ol>

        <p className="note">
          Updated {updated} Cairo time. This page is statically generated and revalidated every{' '}
          {Math.round(REVALIDATE_SECONDS / 60)} minutes.
        </p>
      </section>
    </>
  );
}
