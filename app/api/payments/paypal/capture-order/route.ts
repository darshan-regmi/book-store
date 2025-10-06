import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // PayPal capture API integration would go here
    // This is a simplified mock response
    const captureResult = {
      id: orderId,
      status: 'COMPLETED',
      payer: {
        email_address: 'customer@example.com',
      },
      purchase_units: [
        {
          payments: {
            captures: [
              {
                id: `CAPTURE_${Date.now()}`,
                status: 'COMPLETED',
                amount: {
                  currency_code: 'USD',
                  value: '10.00',
                },
              },
            ],
          },
        },
      ],
    };

    return NextResponse.json(captureResult);

  } catch (error) {
    console.error('PayPal order capture error:', error);
    return NextResponse.json(
      { error: 'Failed to capture PayPal order' },
      { status: 500 }
    );
  }
}