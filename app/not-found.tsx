import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <BookOpen className="w-16 h-16 text-primary mx-auto mb-6" />
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Page not found</h1>
      <p className="text-lg text-gray-600 mb-8">
        The page you were looking for isn&apos;t on our shelves.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/books">
          <Button size="lg">Browse Books</Button>
        </Link>
        <Link href="/">
          <Button variant="outline" size="lg">
            Go Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
