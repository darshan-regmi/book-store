import type { Metadata } from 'next';
import BooksBrowser from '@/components/BooksBrowser';
import { getAllBooks } from '@/lib/firestore-server';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

const TITLE = 'All Books';
const DESCRIPTION =
  'Browse our complete collection of digital books from top authors and publishers. Find your next great read.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/books' },
  openGraph: {
    type: 'website',
    url: absoluteUrl('/books'),
    title: TITLE,
    description: DESCRIPTION,
    siteName: SITE_NAME,
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default async function BooksPage() {
  // Books are fetched on the server so the catalogue is in the initial HTML.
  // If Firestore is unreachable we hand `null` to the client and let it retry,
  // rather than serving an empty page.
  const result = await getAllBooks();

  return <BooksBrowser initialBooks={result.status === 'ok' ? result.data : null} />;
}
