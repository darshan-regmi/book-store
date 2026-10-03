import type { Metadata } from 'next';
import Link from 'next/link';
import BookCard from '@/components/BookCard';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, BookOpen, Users } from 'lucide-react';
import { getFeaturedBooks } from '@/lib/firestore-server';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

const TITLE = 'BookStore - Digital E-Book Library';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    url: SITE_URL,
    title: TITLE,
    description: SITE_DESCRIPTION,
    type: 'website',
    siteName: SITE_NAME,
  },
};

export default async function Home() {
  const featured = await getFeaturedBooks();
  const featuredBooks = featured.status === 'ok' ? featured.data : [];

  const stats = [
    { name: 'Books Available', value: '10,000+', icon: BookOpen },
    { name: 'Happy Readers', value: '50,000+', icon: Users },
    { name: 'Best Sellers', value: '500+', icon: TrendingUp },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-transparent py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Discover Your Next
              <span className="text-primary block">Great Read</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Explore thousands of digital books from bestselling authors and discover
              new voices in literature. Start your reading journey today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/books">
                <Button size="lg" className="flex items-center space-x-2">
                  <span>Browse Books</span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button variant="outline" size="lg">
                  Join Now - It&apos;s Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat) => (
              <div key={stat.name} className="text-center">
                <div className="flex justify-center mb-4">
                  <stat.icon className="w-12 h-12 text-primary" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Books
            </h2>
            <p className="text-xl text-gray-600">
              Handpicked selections from our curated collection
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {featuredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          <div className="text-center">
            <Link href="/books">
              <Button variant="outline" size="lg" className="flex items-center space-x-2">
                <span>View All Books</span>
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="bg-gray-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Stay Updated
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Get notified about new releases, special offers, and reading recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-primary focus:outline-none"
            />
            <Button className="px-8 py-3">
              Subscribe
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
