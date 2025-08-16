'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireRole?: string[];
  redirectTo?: string;
}

export default function AuthGuard({
  children,
  requireAuth = true,
  requireRole = [],
  redirectTo = '/auth/signin'
}: AuthGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // Check if authentication is required
      if (requireAuth && !user) {
        router.push(redirectTo);
        return;
      }

      // Check role requirements
      if (requireRole.length > 0 && user && !requireRole.includes(user.role)) {
        router.push('/403'); // Forbidden page
        return;
      }
    }
  }, [user, loading, requireAuth, requireRole, redirectTo, router]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4" size={48} />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render children if auth requirements not met
  if (requireAuth && !user) {
    return null;
  }

  if (requireRole.length > 0 && user && !requireRole.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}