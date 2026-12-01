import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { getContent } from '@/lib/content/store';
import { siteUrl } from '@/lib/site';
import './globals.css';

const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
});
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-jetbrains-mono',
});
const sans = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
});

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  const title = `${profile.name} — ${profile.role}`;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description: profile.tagline,
    authors: [{ name: profile.name, url: profile.github || undefined }],
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: '/',
      siteName: 'khyati.os',
      title,
      description: profile.tagline,
      // The share image comes from src/app/opengraph-image.tsx automatically.
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: profile.tagline,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ecebe6' },
    { media: '(prefers-color-scheme: dark)', color: '#12141c' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${sans.variable} antialiased`}>
      <body className="min-h-full font-sans text-base leading-relaxed">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
