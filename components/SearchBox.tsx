'use client';

import { useState } from 'react';

type Result = { name: string; country: string; admin1?: string; latitude: number; longitude: number };

export default function SearchBox() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function search(value: string) {
    setQuery(value);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
      url.searchParams.set('name', value.trim());
      url.searchParams.set('count', '5');
      url.searchParams.set('language', 'en');
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error('Search is unavailable right now');
      const data = (await res.json()) as { results?: Result[] };
      setResults((data.results ?? []).slice(0, 5));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="search">
      <input
        value={query}
        onChange={(e) => search(e.target.value)}
        placeholder="Search any city, for example Suez or Aswan"
        aria-label="Search for a city"
      />
      {loading && <p className="hint">Searching…</p>}
      {error && <p className="hint error">{error}</p>}
      {results.length > 0 && (
        <ul className="results">
          {results.map((r) => (
            <li key={`${r.name}-${r.latitude}-${r.longitude}`}>
              <a
                href={`https://www.open-meteo.com/en/docs#latitude=${r.latitude}&longitude=${r.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                {r.name}
                <span>{[r.admin1, r.country].filter(Boolean).join(', ')}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
