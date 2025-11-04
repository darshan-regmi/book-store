"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import ProtectedRoute from "@/components/ProtectedRoute";
import PaymentMethods, { PaymentMethod } from "@/components/PaymentMethods";
import PaymentProcessor from "@/components/PaymentProcessor";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";

type CheckoutStep = "payment-method" | "processing" | "success";

interface PaymentResult {
  method: string;
  transactionId: string;
  orderId: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const [currentStep, setCurrentStep] =
    useState<CheckoutStep>("payment-method");
  const [selectedMethod, setSelectedMethod] = useState<
    PaymentMethod | undefined
  >(undefined);
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(
    null
  );
  const [error, setError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if cart is empty and not on success page
  useEffect(() => {
    if (items.length === 0 && currentStep !== "success") {
      router.push("/cart");
    }
  }, [items.length, currentStep, router]);

  const handlePaymentMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setCurrentStep("processing");
    setError("");
  };

  const handlePaymentSuccess = async (paymentData: any) => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError("");

    try {
      // Validate payment data
      if (!paymentData || !paymentData.transactionId) {
        throw new Error("Invalid payment data received");
      }

      // Prepare order data with safe defaults
      const safeTotal = Number(totalPrice) || 0;

      if (safeTotal <= 0) {
        throw new Error("Invalid order total");
      }

      const safeItems = items.map((item) => ({
        bookId: item.id,
        title: item.title || "Untitled",
        author: item.author || "Unknown",
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
      }));

      if (safeItems.length === 0) {
        throw new Error("No items in cart");
      }

      // Get auth token
      const token = await user?.getIdToken();
      if (!token) {
        throw new Error("Authentication required");
      }

      // Create order
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: safeItems,
          paymentMethod: paymentData.method || "unknown",
          transactionId: paymentData.transactionId,
          total: safeTotal,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create order");
      }

      const result = await response.json();

      if (!result.orderId) {
        throw new Error("Order created but no order ID received");
      }

      // Set payment result and clear cart
      setPaymentResult({
        method: paymentData.method,
        transactionId: paymentData.transactionId,
        orderId: result.orderId,
      });

      setCurrentStep("success");
      clearCart();
    } catch (error) {
      console.error("Order creation error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Payment successful but order creation failed. Please contact support.";
      setError(errorMessage);
      setCurrentStep("payment-method");
      setSelectedMethod(undefined);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentError = (errorMessage: string) => {
    setError(errorMessage || "Payment processing failed. Please try again.");
    setCurrentStep("payment-method");
    setSelectedMethod(undefined);
    setIsSubmitting(false);
  };

  const handleBackToPaymentMethods = () => {
    if (isSubmitting) return;
    setCurrentStep("payment-method");
    setSelectedMethod(undefined);
    setError("");
  };

  const handleBackNavigation = () => {
    if (currentStep === "processing") {
      handleBackToPaymentMethods();
    } else {
      router.push("/cart");
    }
  };

  // Show loading or empty state
  if (items.length === 0 && currentStep !== "success") {
    return (
      <ProtectedRoute>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Your cart is empty
          </h1>
          <p className="text-gray-600 mb-8">
            Add some books to your cart before checking out.
          </p>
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
            {currentStep !== "success" && (
              <Button
                variant="ghost"
                onClick={handleBackNavigation}
                disabled={isSubmitting}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
            <h1 className="text-3xl font-bold text-gray-900">
              {currentStep === "success" ? "Payment Successful!" : "Checkout"}
            </h1>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            <div
              className={`flex items-center space-x-2 ${
                currentStep === "payment-method"
                  ? "text-primary"
                  : "text-gray-500"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === "payment-method"
                    ? "bg-primary text-white"
                    : currentStep === "processing" || currentStep === "success"
                    ? "bg-green-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                {currentStep === "processing" || currentStep === "success"
                  ? "✓"
                  : "1"}
              </div>
              <span className="text-sm sm:text-base">Payment Method</span>
            </div>

            <div className="flex-1 h-px bg-gray-300"></div>

            <div
              className={`flex items-center space-x-2 ${
                currentStep === "processing" ? "text-primary" : "text-gray-500"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === "processing"
                    ? "bg-primary text-white"
                    : currentStep === "success"
                    ? "bg-green-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                {currentStep === "success" ? "✓" : "2"}
              </div>
              <span className="text-sm sm:text-base">Payment</span>
            </div>

            <div className="flex-1 h-px bg-gray-300"></div>

            <div
              className={`flex items-center space-x-2 ${
                currentStep === "success" ? "text-green-600" : "text-gray-500"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep === "success"
                    ? "bg-green-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                {currentStep === "success" ? "✓" : "3"}
              </div>
              <span className="text-sm sm:text-base">Complete</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-800 font-medium">Payment Error</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Content */}
        {currentStep === "payment-method" && (
          <PaymentMethods
            totalAmount={totalPrice}
            onPaymentSelect={handlePaymentMethodSelect}
            selectedMethod={selectedMethod}
          />
        )}

        {currentStep === "processing" && selectedMethod && (
          <PaymentProcessor
            method={selectedMethod}
            amount={totalPrice}
            onBack={handleBackToPaymentMethods}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        )}

        {currentStep === "success" && paymentResult && (
          <div className="text-center py-12">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Payment Successful!
            </h2>
            <p className="text-gray-600 mb-6">
              Your order has been processed successfully. You can now access
              your purchased books.
            </p>

            <div className="bg-gray-50 rounded-lg p-6 mb-8 max-w-md mx-auto">
              <h3 className="font-semibold mb-4 text-gray-900">
                Payment Details
              </h3>
              <div className="space-y-2 text-sm text-left">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order ID:</span>
                  <span className="font-mono font-medium">
                    {paymentResult.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="font-mono font-medium">
                    {paymentResult.transactionId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method:</span>
                  <span className="capitalize font-medium">
                    {paymentResult.method}
                  </span>
                </div>
                <div className="border-t pt-2 mt-2"></div>
                <div className="flex justify-between font-semibold text-base">
                  <span className="text-gray-900">Amount:</span>
                  <span className="text-gray-900">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/profile">
                <Button size="lg">View My Library</Button>
              </Link>
              <Link href="/books">
                <Button variant="outline" size="lg">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
