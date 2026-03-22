import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Talons Hub — Free AI Workstation',
  description: '150+ AI agents, 500+ models, 3 tiers. No login required. Powered by Pollinations, Puter, and BYOK.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: "'DM Sans', sans-serif" }} className="antialiased">
        {children}
      </body>
    </html>
  );
}
