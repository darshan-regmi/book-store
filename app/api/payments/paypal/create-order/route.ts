import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { amount, currency = 'USD' } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    // PayPal API integration would go here
    // This is a simplified mock response
    const order = {
      id: `PAYPAL_${Date.now()}`,
      status: 'CREATED',
      amount: parseFloat(amount),
      currency,
      links: [
        {
          href: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payments/paypal/capture-order`,
          rel: 'capture',
          method: 'POST',
        },
      ],
    };

    return NextResponse.json(order);

  } catch (error) {
    console.error('PayPal order creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create PayPal order' },
      { status: 500 }
    );
  }
}