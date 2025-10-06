import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { token, amount } = await request.json();

    if (!token || !amount) {
      return NextResponse.json(
        { error: 'Token and amount are required' },
        { status: 400 }
      );
    }

    // Khalti verification API call would go here
    const verificationData = {
      url: 'https://khalti.com/api/v2/payment/verify/',
      method: 'POST',
      headers: {
        'Authorization': `Key ${process.env.KHALTI_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        token,
        amount,
      }),
    };

    // Mock response for demo
    const verificationResult = {
      idx: `KHALTI_${Date.now()}`,
      amount: amount,
      mobile: '98XXXXXXXX',
      product_identity: 'ebook-purchase',
      product_name: 'E-Book Purchase',
      state: {
        idx: `STATE_${Date.now()}`,
        name: 'Completed',
      },
    };

    return NextResponse.json(verificationResult);

  } catch (error) {
    console.error('Khalti verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify Khalti payment' },
      { status: 500 }
    );
  }
}