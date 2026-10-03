import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(request: NextRequest) {
  try {
    // Initialise per-request: `new Razorpay({ key_id: '' })` throws, so at
    // module scope an unset key made `next build` fail while collecting page
    // data. Kept here so the production call below can use it.
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || '',
      key_secret: process.env.RAZORPAY_KEY_SECRET || '',
    });

    const { amount, currency = 'INR' } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    const options = {
      amount: Math.round(amount), // Amount should already be in paise
      currency,
      receipt: `receipt_${Date.now()}`,
      notes: {
        source: 'ebook-store',
      },
    };

    // For demo purposes, we'll create a mock order
    // In production, use: const order = await razorpay.orders.create(options);
    const order = {
      id: `order_${Date.now()}`,
      entity: 'order',
      amount: options.amount,
      amount_paid: 0,
      amount_due: options.amount,
      currency: options.currency,
      receipt: options.receipt,
      status: 'created',
      attempts: 0,
      notes: options.notes,
      created_at: Math.floor(Date.now() / 1000),
    };

    return NextResponse.json(order);

  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create Razorpay order' },
      { status: 500 }
    );
  }
}