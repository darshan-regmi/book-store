import { NextRequest, NextResponse } from 'next/server';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Validate book exists and price matches
async function validateBookItem(item: any) {
  try {
    if (!item.bookId || typeof item.bookId !== 'string') {
      return { valid: false, error: 'Invalid book ID' };
    }

    if (!item.quantity || item.quantity < 1 || item.quantity > 100) {
      return { valid: false, error: 'Invalid quantity' };
    }

    if (!item.price || item.price < 0) {
      return { valid: false, error: 'Invalid price' };
    }

    // Optionally verify book exists in database and price matches
    const bookRef = doc(db, 'books', item.bookId);
    const bookSnap = await getDoc(bookRef);

    if (!bookSnap.exists()) {
      return { valid: false, error: `Book ${item.bookId} not found` };
    }

    const bookData = bookSnap.data();

    // Check if price matches (with small tolerance for floating point)
    if (Math.abs(bookData.price - item.price) > 0.01) {
      return {
        valid: false,
        error: `Price mismatch for book ${item.bookId}`
      };
    }

    return { valid: true, bookData };
  } catch (error) {
    console.error('Book validation error:', error);
    return { valid: false, error: 'Failed to validate book' };
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid request', message: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const { items, paymentMethod, transactionId, total, userId, userEmail } = body;

    // 2. Validate user info (now passed from client)
    if (!userId || typeof userId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid user ID' },
        { status: 400 }
      );
    }

    // 3. Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Invalid items', message: 'Cart must contain at least one item' },
        { status: 400 }
      );
    }

    if (items.length > 50) {
      return NextResponse.json(
        { error: 'Too many items', message: 'Maximum 50 items per order' },
        { status: 400 }
      );
    }

    // 4. Validate payment details
    if (!paymentMethod || typeof paymentMethod !== 'string') {
      return NextResponse.json(
        { error: 'Invalid payment method' },
        { status: 400 }
      );
    }

    if (!transactionId || typeof transactionId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid transaction ID' },
        { status: 400 }
      );
    }

    // 5. Validate total
    if (typeof total !== 'number' || total <= 0 || total > 100000) {
      return NextResponse.json(
        { error: 'Invalid total amount' },
        { status: 400 }
      );
    }

    // 6. Validate each book item
    const validatedItems = [];
    let calculatedTotal = 0;

    for (const item of items) {
      const validation = await validateBookItem(item);

      if (!validation.valid) {
        return NextResponse.json(
          { error: 'Invalid item', message: validation.error },
          { status: 400 }
        );
      }

      const itemTotal = item.price * item.quantity;
      calculatedTotal += itemTotal;

      validatedItems.push({
        bookId: item.bookId,
        title: item.title || 'Untitled',
        author: item.author || 'Unknown',
        price: item.price,
        quantity: item.quantity,
        subtotal: itemTotal,
      });
    }

    // 7. Verify total matches calculated total
    if (Math.abs(calculatedTotal - total) > 0.01) {
      return NextResponse.json(
        {
          error: 'Total mismatch',
          message: `Expected total: $${calculatedTotal.toFixed(2)}, received: $${total.toFixed(2)}`
        },
        { status: 400 }
      );
    }

    // 8. Create order document
    const orderData = {
      userId,
      userEmail: userEmail || null,
      items: validatedItems,
      subtotal: calculatedTotal,
      tax: 0, // Calculate tax if needed
      total: calculatedTotal,
      paymentMethod,
      transactionId,
      status: 'completed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, 'orders'), orderData);

    // 9. Return success response
    return NextResponse.json({
      success: true,
      orderId: docRef.id,
      total: calculatedTotal,
      message: 'Order processed successfully',
    }, { status: 201 });

  } catch (error) {
    console.error('Checkout error:', error);

    // Return appropriate error message
    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: 'Server error',
          message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred processing your order'
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error', message: 'Failed to process order' },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}