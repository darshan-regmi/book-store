'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Book } from '@/components/BookCard';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Download, Star, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [userOwnsBook, setUserOwnsBook] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const bookRef = doc(db, 'books', params.id as string);
        const bookSnap = await getDoc(bookRef);
        
        if (bookSnap.exists()) {
          const bookData = {
            id: bookSnap.id,
            ...bookSnap.data(),
            createdAt: bookSnap.data().createdAt?.toDate()
          } as Book;
          setBook(bookData);

          // Check if user owns this book (simplified - you'd check orders collection)
          // For demo purposes, we'll assume they don't own it
          setUserOwnsBook(false);
        } else {
          router.push('/books');
        }
      } catch (error) {
        console.error('Error fetching book:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBook();
    }
  }, [params.id, router]);

  const handleAddToCart = () => {
    if (book) {
      addToCart({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        coverImage: book.coverImage
      });
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gray-200 aspect-[3/4] rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded"></div>
              <div className="h-6 bg-gray-200 rounded w-2/3"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Book Not Found</h1>
        <Link href="/books">
          <Button>Back to Books</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Book Cover */}
        <div className="flex justify-center">
          <div className="relative w-full max-w-md">
            <div className="aspect-[3/4] relative">
              <Image
                src={book.coverImage}
                alt={book.title}
                fill
                className="object-cover rounded-lg shadow-xl"
              />
            </div>
          </div>
        </div>

        {/* Book Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {book.title}
            </h1>
            <p className="text-xl text-gray-600">by {book.author}</p>
          </div>

          {/* Rating */}
          {book.rating && (
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(book.rating!)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-gray-600">
                {book.rating.toFixed(1)} ({book.reviews || 0} reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <div className="text-3xl font-bold text-primary">
            ${book.price.toFixed(2)}
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">About This Book</h2>
            <p className="text-gray-700 leading-relaxed">
              {book.description}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            {userOwnsBook ? (
              <Button className="w-full flex items-center justify-center space-x-2" size="lg">
                <Download className="w-5 h-5" />
                <a 
                  href={book.downloadUrl || '#'} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-inherit"
                >
                  Download Book
                </a>
              </Button>
            ) : (
              <>
                <Button 
                  onClick={handleAddToCart}
                  className="w-full flex items-center justify-center space-x-2" 
                  size="lg"
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>Add to Cart</span>
                </Button>
                
                <Link href="/cart">
                  <Button variant="outline" onClick={handleAddToCart} className="w-full" size="lg">
                    Buy Now
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Book Details */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Book Details</h3>
            <dl className="grid grid-cols-1 gap-3">
              <div className="flex justify-between">
                <dt className="font-medium text-gray-900">Format:</dt>
                <dd className="text-gray-700">Digital (PDF, EPUB)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium text-gray-900">Language:</dt>
                <dd className="text-gray-700">English</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium text-gray-900">File Size:</dt>
                <dd className="text-gray-700">2.5 MB</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium text-gray-900">Pages:</dt>
                <dd className="text-gray-700">324</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}