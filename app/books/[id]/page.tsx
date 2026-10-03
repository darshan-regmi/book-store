import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BookDetailClient from '@/components/BookDetailClient';
import { getBookById } from '@/lib/firestore-server';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getBookById(params.id);

  if (result.status === 'not-found') {
    return { title: 'Book not found', robots: { index: false, follow: true } };
  }

  if (result.status === 'error') {
    // A transient outage must not de-index the whole catalogue.
    return { title: 'Book' };
  }

  const book = result.data;
  const url = absoluteUrl(`/books/${book.id}`);
  const description = book.description?.slice(0, 160);
  const images = book.coverImage ? [{ url: book.coverImage }] : undefined;

  return {
    title: book.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: book.title,
      description,
      images,
      siteName: SITE_NAME,
    },
    twitter: {
      card: 'summary_large_image',
      title: book.title,
      description,
      images: book.coverImage ? [book.coverImage] : undefined,
    },
  };
}

export default async function BookDetailPage({ params }: Props) {
  const result = await getBookById(params.id);

  // A missing book is a real 404 — not a 200 that renders "not found" and then
  // bounces the user back to /books from an effect.
  if (result.status === 'not-found') notFound();

  return (
    <BookDetailClient
      id={params.id}
      initialBook={result.status === 'ok' ? result.data : null}
    />
  );
}
