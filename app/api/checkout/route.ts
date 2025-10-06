import { NextRequest, NextResponse } from 'next/server';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function POST(request: NextRequest) {
  try {
    const { items, paymentMethod, transactionId, total } = await request.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Invalid items' },
        { status: 400 }
      );
    }

    // Verify total matches items
    const calculatedTotal = items.reduce((sum: number, item: any) => 
      sum + (item.price * item.quantity), 0);
    
    if (Math.abs(calculatedTotal - total) > 0.01) {
      return NextResponse.json(
        { error: 'Total amount mismatch' },
        { status: 400 }
      );
    }

    // Create order document
    const orderData = {
      items: items,
      total: total,
      status: 'completed', // For demo, mark as completed immediately
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'orders'), orderData);

    return NextResponse.json({
      success: true,
      orderId: docRef.id,
      paymentMethod,
      transactionId,
      message: 'Order processed successfully'
    });

  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}