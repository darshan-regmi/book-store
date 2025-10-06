'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Download, Home, User } from 'lucide-react';
import Link from 'next/link';

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const router = useRouter();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-8">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Successful!</h1>
        <p className="text-gray-600">
          Thank you for your purchase. Your e-books are ready for download.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
          <CardDescription>
            Order #{orderId || 'N/A'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                <span className="text-green-800 font-medium">Payment processed successfully</span>
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <Download className="w-5 h-5 text-blue-500 mr-2" />
                <span className="text-blue-800 font-medium">Your e-books are now available in your library</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/profile" className="block">
          <Button className="w-full flex items-center justify-center space-x-2">
            <User className="w-4 h-4" />
            <span>View My Library</span>
          </Button>
        </Link>
        
        <Link href="/" className="block">
          <Button variant="outline" className="w-full flex items-center justify-center space-x-2">
            <Home className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Button>
        </Link>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-600 mb-4">
          Questions about your order? Contact our support team.
        </p>
        <Button variant="link">Contact Support</Button>
      </div>
    </div>
  );
}