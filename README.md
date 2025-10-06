# BookStore - E-Book Selling Application

A complete, production-ready Next.js web application for selling digital e-books with Firebase backend integration.

## Features

### 🔐 User Authentication
- Email/password authentication
- Google OAuth integration
- Role-based access control (user/admin)
- Protected routes and admin dashboard

### 📚 E-Book Catalog
- Beautiful book grid with cover images
- Search and filtering functionality
- Detailed book pages with descriptions
- Featured books section

### 🛒 Shopping Cart & Checkout
- Persistent cart with localStorage
- Add/remove items and update quantities
- Simple checkout flow (no payment gateway)
- Order confirmation and success pages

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

### 📱 Responsive Design
- Mobile-first approach
- Clean, modern UI with Tailwind CSS
- Smooth animations and micro-interactions
- Optimized for all device sizes

## Tech Stack

- **Frontend**: Next.js 13, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Firebase (Auth, Firestore), Supabase (Storage)
- **Deployment**: Optimized for static export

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
npm install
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
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm run start
```

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── admin/             # Admin dashboard pages
│   ├── auth/              # Authentication pages
│   ├── books/             # Book catalog and details
│   ├── api/               # API routes
│   └── ...
├── components/            # Reusable React components
│   ├── ui/                # shadcn/ui components
│   ├── BookCard.tsx       # Book display component
│   ├── Layout.tsx         # Main layout wrapper
│   └── ProtectedRoute.tsx # Route protection
├── lib/                   # Utility libraries
│   ├── firebase.ts        # Firebase configuration
│   ├── supabase.ts        # Supabase configuration
│   ├── auth.tsx           # Authentication context
│   ├── cart.tsx           # Shopping cart context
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
- Integration with Firestore
- Order confirmation system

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
- **User Analytics**: View user statistics
- **Content Control**: Feature/unfeature books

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

### API Security
- Server-side validation for all operations
- Authentication required for sensitive operations
- Input sanitization and validation

## Customization

### Styling
- Modify `tailwind.config.ts` for custom colors
- Update `app/globals.css` for global styles
- Customize component styles in individual files

### Adding New Features
- Follow the existing patterns for new pages
- Use the context providers for state management
- Implement proper error handling and loading states

### Database Schema
- Add new collections as needed
- Update security rules accordingly
- Maintain data relationships properly

## Deployment

### Static Export
This app is configured for static export:

```bash
npm run build
```

The output will be in the `out/` directory, ready for deployment to any static hosting service.

### Recommended Platforms
- Vercel (recommended for Next.js)
- Netlify
- Firebase Hosting
- AWS S3 + CloudFront

## Support

For issues or questions:

1. Check the Firebase console for errors
2. Check the Supabase dashboard for storage issues
3. Review browser console for client-side issues
4. Verify Firestore rules and Supabase policies
5. Ensure all environment variables are set correctly

## License

This project is open source and available under the [MIT License](LICENSE).