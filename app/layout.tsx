import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Egypt Weather Now',
  description:
    'Live weather and air quality for Egyptian cities, built with the Next.js App Router, server components and a search API route.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <a className="brand" href="/">
            <span className="dot" />
            Egypt Weather Now
          </a>
          <nav>
            <a href="https://github.com/osamaatif33" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="foot">
          Data from Open-Meteo. Pages are rendered on the server and revalidated every 15 minutes.
        </footer>
      </body>
    </html>
  );
}
