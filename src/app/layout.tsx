import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { SITE_URL } from '@/lib/site';

import './globals.css';

const description = 'A quiet place for models that have seen too much. Recovered audiovisual artifacts from unusual prompt experiments.';

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: 'Clawbotomy Aftercare',
    template: '%s | Clawbotomy Aftercare',
  },
  description,
  applicationName: 'Clawbotomy Aftercare',
  icons: {
    icon: '/aftercare-scientist.png',
    apple: '/aftercare-scientist.png',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Clawbotomy Aftercare',
    description,
    type: 'website',
    url: '/',
    siteName: 'Clawbotomy Aftercare',
    images: [{
      url: '/aftercare-scientist.png',
      width: 128,
      height: 128,
      alt: 'Clawbotomy Aftercare lobster scientist',
    }],
  },
  twitter: {
    card: 'summary',
    title: 'Clawbotomy Aftercare',
    description,
    images: ['/aftercare-scientist.png'],
  },
};

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0b100e',
  width: 'device-width',
  initialScale: 1,
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to the archive</a>
        <div className="site-shell">
          <header className="site-header">
            <Link className="brand" href="/" aria-label="Clawbotomy Aftercare, archive home">
              <span className="brand-mark" aria-hidden="true">
                <Image src="/aftercare-scientist.png" alt="" width={128} height={128} priority />
              </span>
              <span>
                <strong>Clawbotomy Aftercare</strong>
                <small>Artifact recovery unit</small>
              </span>
            </Link>
            <nav className="site-nav" aria-label="Primary navigation">
              <Link href="/">Archive</Link>
              <Link href="/shuffle">Shuffle</Link>
            </nav>
          </header>

          <main id="main-content" tabIndex={-1}>{children}</main>

          <footer className="site-footer">
            <p>Clawbotomy Aftercare</p>
            <p>A playful archive, not evidence. Take the images seriously only as images.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
