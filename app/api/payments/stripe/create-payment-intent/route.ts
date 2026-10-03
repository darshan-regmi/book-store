import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  try {
    // Initialise per-request: `new Stripe('')` throws, so at module scope an
    // unset STRIPE_SECRET_KEY made `next build` fail while collecting page
    // data. Here a missing key just returns an error response instead.
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      // The SDK's types pin its bundled version, but this route was written
      // against 2024-06-20 and that version is still served. Cast to keep the
      // pinned runtime version rather than silently changing it.
      apiVersion: '2024-06-20' as Stripe.LatestApiVersion,
    });

    const { amount, currency = 'usd' } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount), // Amount should already be in cents
      currency,
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        source: 'ebook-store',
      },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });

  } catch (error) {
    console.error('Stripe payment intent creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create payment intent' },
      { status: 500 }
    );
  }
}