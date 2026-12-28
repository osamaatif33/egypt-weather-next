import { NextResponse } from 'next/server';

type GeoResult = {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
};

export const revalidate = 3600;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (q.length < 2) {
    return NextResponse.json({ results: [] }, { status: 400 });
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', q);
  url.searchParams.set('count', '5');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`Geocoding failed with ${res.status}`);
    const data = (await res.json()) as { results?: GeoResult[] };
    return NextResponse.json({ query: q, results: data.results ?? [] });
  } catch {
    return NextResponse.json({ error: 'Geocoding is unavailable' }, { status: 502 });
  }
}
