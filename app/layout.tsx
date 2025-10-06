import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';
import Layout from '@/components/Layout';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'BookStore - Digital E-Book Library',
  description: 'Discover, purchase, and enjoy thousands of digital books from top authors and publishers.',
  keywords: 'ebooks, digital books, reading, literature, authors, publishers',
  authors: [{ name: 'BookStore Team' }],
  openGraph: {
    title: 'BookStore - Digital E-Book Library',
    description: 'Discover, purchase, and enjoy thousands of digital books from top authors and publishers.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BookStore - Digital E-Book Library',
    description: 'Discover, purchase, and enjoy thousands of digital books from top authors and publishers.',
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <Layout>
              {children}
            </Layout>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}