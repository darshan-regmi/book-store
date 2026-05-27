# BookStore - E-Book Selling Application

A complete, production-ready Next.js web application for selling digital e-books with Firebase backend integration.

## Features

### 🔐 User Authentication

- Email/password authentication
- Google OAuth integration
- Role-based access control (user/admin)
- Protected routes and admin dashboard

### 💳 Multiple Payment Options

- **International**: Stripe, PayPal, Google Pay, Apple Pay
- **Nepal**: eSewa, Khalti
- **India**: Razorpay
- **Security**: PCI DSS compliant payment processing
- **Flexibility**: Easy to add new payment methods

### 📚 E-Book Catalog

- Beautiful book grid with cover images
- Search and filtering functionality
- Detailed book pages with descriptions
- Featured books section

### 🛒 Shopping Cart & Checkout

- Persistent cart with localStorage
- Add/remove items and update quantities
- Multi-step checkout with payment selection
- Order confirmation and success pages
- Real-time payment processing

### 👤 User Profile & Orders

- User profile with order history
- Digital library for purchased books
- Secure download links for owned books
- Account settings and preferences

### 🔧 Admin Dashboard

- Book management (add, edit, delete)
- Order tracking and management
- Analytics and performance metrics
- User management capabilities
- Payment method analytics

### 📱 Responsive Design

- Mobile-first approach
- Clean, modern UI with Tailwind CSS
- Smooth animations and micro-interactions
- Optimized for all device sizes

## Tech Stack

- **Frontend**: Next.js 13, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Firebase (Auth, Firestore), Supabase (Storage)
- **Payments**: Stripe, PayPal, eSewa, Khalti, Razorpay, Google Pay, Apple Pay
- **Deployment**: Optimized for static export

## Payment Gateway Setup

### 1. Stripe (International)

1. Create account at [stripe.com](https://stripe.com)
2. Get API keys from Dashboard → Developers → API keys
3. Add to `.env.local`:

   ```env
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   ```

### 2. PayPal (International)

1. Create account at [developer.paypal.com](https://developer.paypal.com)
2. Create app and get Client ID and Secret
3. Add to `.env.local`:

   ```env
   NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_client_id
   PAYPAL_CLIENT_SECRET=your_client_secret
   ```

### 3. eSewa (Nepal)

1. Register merchant account at [esewa.com.np](https://esewa.com.np)
2. Get merchant credentials
3. Add to `.env.local`:

   ```env
   NEXT_PUBLIC_ESEWA_MERCHANT_ID=your_merchant_id
   NEXT_PUBLIC_ESEWA_SECRET_KEY=your_secret_key
   ```

### 4. Khalti (Nepal)

1. Create merchant account at [khalti.com](https://khalti.com)
2. Get API keys from dashboard
3. Add to `.env.local`:

   ```env
   NEXT_PUBLIC_KHALTI_PUBLIC_KEY=your_public_key
   KHALTI_SECRET_KEY=your_secret_key
   ```

### 5. Razorpay (India)

1. Create account at [razorpay.com](https://razorpay.com)
2. Get API keys from Dashboard → Settings → API Keys
3. Add to `.env.local`:

   ```env
   NEXT_PUBLIC_RAZORPAY_KEY_ID=your_key_id
   RAZORPAY_KEY_SECRET=your_key_secret
   ```

### 6. Google Pay & Apple Pay

These are automatically available on supported devices and browsers. No additional setup required for basic functionality.

## Backend Setup

This application uses Firebase for authentication and database, and Supabase for file storage (more cost-effective for storing PDFs and images).

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication and Firestore

### 2. Configure Authentication

1. Go to Authentication > Sign-in method
2. Enable Email/Password and Google
3. Add your domain to authorized domains

### 3. Set up Firestore Database

Create the following collections with these rules:

```javascript
// Firestore Rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Books collection
    match /books/{bookId} {
      allow read: if true; // Public read access
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Orders collection
    match /orders/{orderId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

### 4. Create Supabase Project

1. Go to [Supabase](https://supabase.com/) and create a new project
2. Go to Storage in your Supabase dashboard
3. Create two buckets:
   - `book-covers` (public bucket for cover images)
   - `book-files` (private bucket for PDF/EPUB files)

### 5. Configure Supabase Storage Policies

For the `book-covers` bucket (public access for cover images):

```sql
-- Allow public read access to cover images
CREATE POLICY "Public read access for covers" ON storage.objects
FOR SELECT USING (bucket_id = 'book-covers');

-- Allow authenticated users to upload covers (for admin)
CREATE POLICY "Authenticated users can upload covers" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'book-covers' AND auth.role() = 'authenticated');

-- Allow authenticated users to update covers (for admin)
CREATE POLICY "Authenticated users can update covers" ON storage.objects
FOR UPDATE USING (bucket_id = 'book-covers' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete covers (for admin)
CREATE POLICY "Authenticated users can delete covers" ON storage.objects
FOR DELETE USING (bucket_id = 'book-covers' AND auth.role() = 'authenticated');
```

For the `book-files` bucket (authenticated access for purchased books):

```sql
-- Allow authenticated users to read book files (you can add more specific logic)
CREATE POLICY "Authenticated users can read book files" ON storage.objects
FOR SELECT USING (bucket_id = 'book-files' AND auth.role() = 'authenticated');

-- Allow authenticated users to upload book files (for admin)
CREATE POLICY "Authenticated users can upload book files" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'book-files' AND auth.role() = 'authenticated');

-- Allow authenticated users to update book files (for admin)
CREATE POLICY "Authenticated users can update book files" ON storage.objects
FOR UPDATE USING (bucket_id = 'book-files' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete book files (for admin)
CREATE POLICY "Authenticated users can delete book files" ON storage.objects
FOR DELETE USING (bucket_id = 'book-files' AND auth.role() = 'authenticated');
```

### 6. Update Configuration Files

Replace the Firebase config in `/lib/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

Replace the Supabase config in `/lib/supabase.ts`:

```typescript
const supabaseUrl = 'https://your-project-id.supabase.co';
const supabaseAnonKey = 'your-supabase-anon-key';
```

## Installation & Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd bookstore-app
pnpm install
```

### 2. Environment Variables

Create `.env.local` file:

```env
# Firebase Configuration (for server-side operations)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_PRIVATE_KEY="your-private-key"

# Next.js Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Payment Gateway Configuration
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_secret
NEXT_PUBLIC_ESEWA_MERCHANT_ID=your_esewa_merchant_id
NEXT_PUBLIC_KHALTI_PUBLIC_KEY=your_khalti_public_key
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 3. Run Development Server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
pnpm run build
pnpm run start
```

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── admin/             # Admin dashboard pages
│   ├── auth/              # Authentication pages
│   ├── books/             # Book catalog and details
│   ├── checkout/          # Payment and checkout flow
│   ├── api/               # API routes
│   │   └── payments/      # Payment gateway APIs
│   └── ...
├── components/            # Reusable React components
│   ├── ui/                # shadcn/ui components
│   ├── BookCard.tsx       # Book display component
│   ├── Layout.tsx         # Main layout wrapper
│   ├── PaymentMethods.tsx # Payment method selection
│   ├── PaymentProcessor.tsx # Payment processing
│   └── ProtectedRoute.tsx # Route protection
├── lib/                   # Utility libraries
│   ├── firebase.ts        # Firebase configuration
│   ├── supabase.ts        # Supabase configuration
│   ├── auth.tsx           # Authentication context
│   ├── cart.tsx           # Shopping cart context
│   ├── payments/          # Payment gateway integrations
│   │   ├── stripe.ts      # Stripe integration
│   │   ├── paypal.ts      # PayPal integration
│   │   ├── esewa.ts       # eSewa integration
│   │   ├── khalti.ts      # Khalti integration
│   │   └── razorpay.ts    # Razorpay integration
│   └── utils.ts           # Utility functions
└── ...
```

## Key Features Explained

### Authentication Context (`/lib/auth.tsx`)

- Manages user state across the app
- Handles sign in/up with email and Google
- Creates user profiles in Firestore
- Provides role-based access control

### Shopping Cart (`/lib/cart.tsx`)

- Persistent cart using localStorage
- Add, remove, and update quantities
- Calculate totals and item counts
- Clear cart after purchase

### Payment Processing (`/components/PaymentMethods.tsx`)

- Multi-gateway payment support
- Regional payment method detection
- Secure payment processing
- Transaction verification and recording

### Protected Routes (`/components/ProtectedRoute.tsx`)

- Redirect unauthenticated users to login
- Admin-only route protection
- Loading states during auth checks

### Book Management

- CRUD operations for books (admin only)
- File uploads for covers and book files
- Search and filtering capabilities
- Featured books system

### Order Processing (`/app/api/checkout/route.ts`)

- Server-side order creation
- Order validation and processing
- Payment method recording
- Integration with Firestore
- Order confirmation system

### Payment Gateway Integration

- **Stripe**: Credit/debit cards worldwide
- **PayPal**: Global digital wallet
- **eSewa**: Nepal's leading digital wallet
- **Khalti**: Popular Nepali payment system
- **Razorpay**: Comprehensive Indian payment solution
- **Google Pay**: Quick mobile payments
- **Apple Pay**: Secure iOS payments

## Admin Features

### Creating Your First Admin User

1. Register a normal user account
2. Go to Firestore console
3. Find your user document in the `users` collection
4. Change the `role` field from `"user"` to `"admin"`
5. The user will now have admin access

### Admin Capabilities

- **Book Management**: Add, edit, delete books
- **Order Tracking**: View and manage all orders
- **Payment Analytics**: Monitor payment method usage
- **User Analytics**: View user statistics
- **Content Control**: Feature/unfeature books

## Payment Method Comparison

| Method | Regions | Fees | Setup Difficulty | User Experience |
|--------|---------|------|------------------|------------------|
| Stripe | Global | 2.9% + $0.30 | Easy | Excellent |
| PayPal | Global | 2.9% + $0.30 | Easy | Good |
| Google Pay | Global | 2.9% | Easy | Excellent |
| Apple Pay | Global | 2.9% | Easy | Excellent |
| eSewa | Nepal | 1.5% | Medium | Good |
| Khalti | Nepal | 1.5% | Medium | Good |
| Razorpay | India | 2% | Easy | Excellent |

## Sample Data

To get started quickly, you can add sample books through the admin interface or directly in Firestore:

```javascript
// Sample book document
{
  title: "The Great Adventure",
  author: "Jane Smith",
  price: 12.99,
  description: "An exciting tale of discovery and friendship...",
  coverImage: "https://images.pexels.com/photos/1323712/pexels-photo-1323712.jpeg",
  downloadUrl: "", // URL to the actual book file
  featured: true,
  rating: 4.5,
  reviews: 125,
  createdAt: "2025-01-01T00:00:00Z"
}
```

## Security Considerations

### Firestore Security Rules

- Users can only access their own data
- Admin role required for book management
- Public read access for book catalog
- Secure order and user data access

### File Security

- Cover images are publicly readable
- Book files require authentication
- Supabase storage policies control access
- Upload restrictions for file types and sizes

### Payment Security

- PCI DSS compliant payment processing
- Secure API key management
- Transaction verification
- Encrypted payment data transmission

### API Security

- Server-side validation for all operations
- Authentication required for sensitive operations
- Input sanitization and validation
- Payment webhook verification

## Customization

### Styling

- Modify `tailwind.config.ts` for custom colors
- Update `app/globals.css` for global styles
- Customize component styles in individual files

### Adding New Features

- Follow the existing patterns for new pages
- Use the context providers for state management
- Implement proper error handling and loading states

### Adding New Payment Methods

1. Create integration file in `/lib/payments/`
2. Add API routes in `/app/api/payments/`
3. Update `PaymentMethods.tsx` component
4. Add environment variables

### Database Schema

- Add new collections as needed
- Update security rules accordingly
- Maintain data relationships properly

## Deployment

### Static Export

This app is configured for static export:

```bash
pnpm run build
```

The output will be in the `out/` directory, ready for deployment to any static hosting service.

### Recommended Platforms

- Vercel (recommended for Next.js)
- Netlify
- Firebase Hosting
- AWS S3 + CloudFront

### Environment Variables for Production

Make sure to set all required environment variables in your deployment platform:

- Firebase configuration
- Supabase configuration  
- Payment gateway API keys
- Base URL for callbacks

## Support

For issues or questions:

1. Check the Firebase console for errors
2. Check the Supabase dashboard for storage issues
3. Verify payment gateway configurations
4. Review browser console for client-side issues
5. Verify Firestore rules and Supabase policies
6. Ensure all environment variables are set correctly
7. Test payment flows in sandbox/test mode first

## License

This project is open source and available under the [MIT License](LICENSE).
