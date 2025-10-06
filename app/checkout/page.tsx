'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import ProtectedRoute from '@/components/ProtectedRoute';
import PaymentMethods, { PaymentMethod } from '@/components/PaymentMethods';
import PaymentProcessor from '@/components/PaymentProcessor';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CircleCheck as CheckCircle } from 'lucide-react';
import Link from 'next/link';

type CheckoutStep = 'payment-method' | 'processing' | 'success';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('payment-method');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [paymentResult, setPaymentResult] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const handlePaymentMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setCurrentStep('processing');
    setError('');
  };

  const handlePaymentSuccess = async (paymentData: any) => {
    try {
      // Create order in database
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await user?.getIdToken()}`,
        },
        body: JSON.stringify({
          items: items.map(item => ({
            bookId: item.id,
            title: item.title,
            author: item.author,
            price: item.price,
            quantity: item.quantity,
          })),
          paymentMethod: paymentData.method,
          transactionId: paymentData.transactionId,
          total: totalPrice,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setPaymentResult({ ...paymentData, orderId: result.orderId });
        setCurrentStep('success');
        clearCart();
      } else {
        throw new Error('Failed to create order');
      }
    } catch (error) {
      console.error('Order creation error:', error);
      setError('Payment successful but order creation failed. Please contact support.');
    }
  };

  const handlePaymentError = (errorMessage: string) => {
    setError(errorMessage);
    setCurrentStep('payment-method');
    setSelectedMethod(null);
  };

  const handleBackToPaymentMethods = () => {
    setCurrentStep('payment-method');
    setSelectedMethod(null);
    setError('');
  };

  if (items.length === 0) {
    return (
      <ProtectedRoute>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-8">Add some books to your cart before checking out.</p>
          <Link href="/books">
            <Button>Browse Books</Button>
          </Link>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            {currentStep !== 'success' && (
              <Button 
                variant="ghost" 
                onClick={() => currentStep === 'processing' ? handleBackToPaymentMethods() : router.back()}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
            <h1 className="text-3xl font-bold text-gray-900">
              {currentStep === 'success' ? 'Payment Successful!' : 'Checkout'}
            </h1>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${
              currentStep === 'payment-method' ? 'text-primary' : 'text-gray-500'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === 'payment-method' 
                  ? 'bg-primary text-white' 
                  : currentStep === 'processing' || currentStep === 'success'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200'
              }`}>
                {currentStep === 'processing' || currentStep === 'success' ? '✓' : '1'}
              </div>
              <span>Payment Method</span>
            </div>
            
            <div className="flex-1 h-px bg-gray-300"></div>
            
            <div className={`flex items-center space-x-2 ${
              currentStep === 'processing' ? 'text-primary' : 'text-gray-500'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === 'processing' 
                  ? 'bg-primary text-white' 
                  : currentStep === 'success'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200'
              }`}>
                {currentStep === 'success' ? '✓' : '2'}
              </div>
              <span>Payment</span>
            </div>
            
            <div className="flex-1 h-px bg-gray-300"></div>
            
            <div className={`flex items-center space-x-2 ${
              currentStep === 'success' ? 'text-green-600' : 'text-gray-500'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === 'success' 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-200'
              }`}>
                {currentStep === 'success' ? '✓' : '3'}
              </div>
              <span>Complete</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* Content */}
        {currentStep === 'payment-method' && (
          <PaymentMethods
            totalAmount={totalPrice}
            onPaymentSelect={handlePaymentMethodSelect}
            selectedMethod={selectedMethod}
          />
        )}

        {currentStep === 'processing' && selectedMethod && (
          <PaymentProcessor
            method={selectedMethod}
            amount={totalPrice}
            onBack={handleBackToPaymentMethods}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        )}

        {currentStep === 'success' && (
          <div className="text-center py-12">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Payment Successful!</h2>
            <p className="text-gray-600 mb-6">
              Your order has been processed successfully. You can now access your purchased books.
            </p>
            
            {paymentResult && (
              <div className="bg-gray-50 rounded-lg p-6 mb-8 max-w-md mx-auto">
                <h3 className="font-semibold mb-4">Payment Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Order ID:</span>
                    <span className="font-mono">{paymentResult.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Transaction ID:</span>
                    <span className="font-mono">{paymentResult.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Method:</span>
                    <span className="capitalize">{paymentResult.method}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Amount:</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/profile">
                <Button size="lg">View My Library</Button>
              </Link>
              <Link href="/books">
                <Button variant="outline" size="lg">Continue Shopping</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}