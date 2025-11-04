"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, totalPrice, clearCart } =
    useCart();
  const { user } = useAuth();
  const [processing, setProcessing] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    console.log("Initiating checkout...");
    if (!user) {
      router.push("/auth/login?redirect=/cart");
      return;
    }

    console.log("User is authenticated, proceeding to checkout...");
    setProcessing(true);

    console.log("Cart items:", items);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.uid, // Add this
          userEmail: user.email, // Add this
          items: items.map((item) => ({
            bookId: item.id,
            title: item.title,
            author: item.author,
            quantity: item.quantity,
            price: item.price,
          })),
          paymentMethod: "card",
          transactionId: `txn_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          total: totalPrice,
        }),
      });
      // ... rest of the code
      console.log("Checkout response status:", response.status);

      if (response.ok) {
        console.log("Checkout successful");
        const result = await response.json();
        console.log("Checkout result:", result);
        clearCart();
        router.push(`/order-success?orderId=${result.orderId}`);
      } else {
        console.error("Checkout failed");
        const error = await response.json();
        throw new Error(error.message || "Checkout failed");
      }
    } catch (error) {
      console.log("error caught during checkout");
      console.error("Checkout error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Checkout failed. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (!items || items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Your cart is empty
          </h1>
          <p className="text-gray-600 mb-8">
            Discover amazing books and add them to your cart to get started.
          </p>
          <Link href="/books">
            <Button size="lg">Browse Books</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="relative w-20 h-28 flex-shrink-0">
                    <Image
                      src={item.coverImage || "/placeholder-book.jpg"}
                      alt={item.title || "Book cover"}
                      fill
                      sizes="80px"
                      className="object-cover rounded"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder-book.jpg";
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {item.title || "Untitled"}
                    </h3>
                    <p className="text-gray-600">
                      by {item.author || "Unknown Author"}
                    </p>
                    <p className="text-lg font-semibold text-primary">
                      $
                      {typeof item.price === "number"
                        ? item.price.toFixed(2)
                        : "0.00"}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            Math.max(1, item.quantity - 1)
                          )
                        }
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-12 text-center font-medium">
                        {item.quantity || 1}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-600 hover:text-red-800 hover:bg-red-50"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-gray-700">
                <span>
                  Subtotal (
                  {items.reduce((sum, item) => sum + (item.quantity || 0), 0)}{" "}
                  items)
                </span>
                <span className="font-medium">
                  ${(totalPrice || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span className="font-medium">Free</span>
              </div>

              <div className="flex justify-between text-gray-700">
                <span>Tax</span>
                <span className="font-medium">$0.00</span>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-semibold text-gray-900">
                  <span>Total</span>
                  <span>${(totalPrice || 0).toFixed(2)}</span>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleCheckout}
                disabled={processing || items.length === 0}
              >
                {processing ? "Processing..." : "Proceed to Checkout"}
              </Button>

              {!user && (
                <p className="text-sm text-gray-600 text-center">
                  You&apos;ll be asked to log in to complete your purchase
                </p>
              )}

              <div className="text-center">
                <Link
                  href="/books"
                  className="text-primary hover:underline text-sm font-medium"
                >
                  Continue Shopping
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
