# Supabase Setup Guide for E-Book Store

This guide will help you set up Supabase storage for your e-book store application.

## Why Supabase for Storage?

- **Cost-effective**: 1GB free storage vs Firebase's limited free tier
- **Simple pricing**: $0.021 per GB after free tier
- **Better performance**: Built on PostgreSQL with excellent CDN
- **Easy integration**: Simple REST API and JavaScript SDK

## Step-by-Step Setup

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up/in with GitHub (recommended)
4. Click "New Project"
5. Choose your organization
6. Fill in project details:
   - Name: `ebook-store` (or your preferred name)
   - Database Password: Generate a strong password
   - Region: Choose closest to your users
7. Click "Create new project"

### 2. Get Your Project Credentials

1. Go to Settings → API
2. Copy these values:
   - **Project URL**: `https://your-project-id.supabase.co`
   - **Anon (public) key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### 3. Create Storage Buckets

1. Go to Storage in your Supabase dashboard
2. Click "Create bucket"
3. Create first bucket:
   - Name: `book-covers`
   - Public bucket: ✅ **Yes** (for cover images)
   - File size limit: 5MB
   - Allowed MIME types: `image/*`
4. Create second bucket:
   - Name: `book-files`
   - Public bucket: ❌ **No** (for PDF/EPUB files)
   - File size limit: 50MB
   - Allowed MIME types: `application/pdf,application/epub+zip`

### 4. Configure Storage Policies

Go to Storage → Policies and add these policies:

#### For `book-covers` bucket

```sql
-- Allow everyone to read cover images
CREATE POLICY "Public read access for covers" ON storage.objects
FOR SELECT USING (bucket_id = 'book-covers');

-- Allow authenticated users to upload covers
CREATE POLICY "Authenticated upload for covers" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'book-covers' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to update covers
CREATE POLICY "Authenticated update for covers" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'book-covers' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete covers
CREATE POLICY "Authenticated delete for covers" ON storage.objects
FOR DELETE USING (
  bucket_id = 'book-covers' 
  AND auth.role() = 'authenticated'
);
```

#### For `book-files` bucket

```sql
-- Allow authenticated users to read book files
CREATE POLICY "Authenticated read for book files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'book-files' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to upload book files
CREATE POLICY "Authenticated upload for book files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'book-files' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to update book files
CREATE POLICY "Authenticated update for book files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'book-files' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete book files
CREATE POLICY "Authenticated delete for book files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'book-files' 
  AND auth.role() = 'authenticated'
);
```

### 5. Update Environment Variables

Add these to your `.env.local` file:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 6. Test the Setup

1. Start your development server: `pnpm run dev`
2. Go to the admin panel: `/admin`
3. Try adding a new book with cover image and PDF file
4. Check your Supabase Storage dashboard to see uploaded files

## File Organization

The app organizes files as follows:

```
book-covers/
├── cover_1640995200000_abc123_book-title.jpg
├── cover_1640995300000_def456_another-book.png
└── ...

book-files/
├── book_1640995200000_abc123_book-title.pdf
├── book_1640995300000_def456_another-book.epub
└── ...
```

## Security Features

- **Public covers**: Cover images are publicly accessible for fast loading
- **Private books**: Book files require authentication
- **File validation**: Only allowed file types can be uploaded
- **Size limits**: Prevents abuse with reasonable file size limits
- **Unique names**: Prevents conflicts with timestamp + random string naming

## Monitoring Usage

1. Go to Settings → Usage in your Supabase dashboard
2. Monitor storage usage and bandwidth
3. Set up billing alerts if needed

## Troubleshooting

### Upload Fails

- Check file size limits in bucket settings
- Verify MIME type is allowed
- Check browser console for detailed errors

### Files Not Accessible

- Verify bucket policies are correctly set
- Check if bucket is public (for covers) or private (for books)
- Ensure user is authenticated for private files

### Performance Issues

- Enable CDN in Supabase settings
- Consider image optimization for covers
- Use appropriate file formats (WebP for images, compressed PDFs)

## Cost Estimation

**Free Tier**: 1GB storage, 2GB bandwidth
**Paid**: $0.021/GB storage, $0.09/GB bandwidth

**Example monthly costs**:

- 100 books (50MB each) = 5GB storage = ~$0.08/month
- 1000 downloads (5MB avg) = 5GB bandwidth = ~$0.45/month
- **Total**: ~$0.53/month for moderate usage

Much more affordable than Firebase Storage!
