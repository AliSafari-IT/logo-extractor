import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'logo-extractor',
  description: 'Extract website logos quickly with Next.js and the Google favicon service.',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
