import './globals.css';
import type { Metadata } from 'next';
import { ServiceWorkerClient } from '@/components/ServiceWorkerClient';

export const metadata: Metadata = {
  title: 'Calorie Tracker ? Offline First',
  description: 'Fast, private, offline calorie tracking with local foods',
  applicationName: 'CalTrack',
  themeColor: '#0ea5e9',
  manifest: '/manifest.webmanifest',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
  },
  icons: [
    { url: '/icon.svg', type: 'image/svg+xml' },
    { url: '/maskable.svg', type: 'image/svg+xml', rel: 'mask-icon' },
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ServiceWorkerClient />
        <div className="container py-6">
          <header className="mb-6 flex items-center justify-between">
            <h1 className="text-xl font-semibold">CalTrack</h1>
            <nav className="flex gap-3 text-sm">
              <a className="hover:underline" href="/">Dashboard</a>
              <a className="hover:underline" href="/foods">Foods</a>
              <a className="hover:underline" href="/scan">Scan</a>
              <a className="hover:underline" href="/settings">Settings</a>
            </nav>
          </header>
          {children}
          <footer className="mt-10 text-center text-xs text-white/50">
            <p>Offline-first. No ads. Your data stays on-device.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
