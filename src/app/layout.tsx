import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: {
    default: 'BahamasHomes – Bahamas Real Estate',
    template: '%s | BahamasHomes',
  },
  description: 'Find homes, condos, land, and investment properties in Nassau, Paradise Island, and Eleuthera. The Bahamas\' premier real estate platform.',
  keywords: ['Bahamas real estate', 'Nassau homes for sale', 'Paradise Island property', 'Eleuthera real estate', 'Bahamas MLS', 'island homes'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://bahamashomes.bs',
    siteName: 'BahamasHomes',
    title: 'BahamasHomes – Find Your Island Home',
    description: 'The Bahamas\' most complete real estate platform. Search Nassau, Paradise Island, Eleuthera and beyond.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
