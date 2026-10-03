import type { Metadata } from 'next';

// Admin is gated client-side (ProtectedRoute), so it serves a 200 to anyone.
// robots.txt Disallow is a request, not a de-index — this is the real signal.
export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
