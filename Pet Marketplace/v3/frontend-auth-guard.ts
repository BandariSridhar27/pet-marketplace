// frontend/src/components/auth/AuthGuard.tsx
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireRole?: string[];
  redirectTo?: string;
}

const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  requireAuth = true,
  requireRole = [],
  redirectTo = '/auth/signin'
}) => {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      // Wait for auth check to complete
      if (isLoading) return;

      // Check if authentication is required
      if (requireAuth && !isAuthenticated) {
        router.push(`${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}`);
        return;
      }

      // Check role requirements
      if (requireRole.length > 0 && user) {
        if (!requireRole.includes(user.role)) {
          router.push('/unauthorized');
          return;
        }
      }

      // User is authorized
      setAuthorized(true);
    };

    checkAuth();
  }, [isLoading, isAuthenticated, user, requireAuth, requireRole, router, redirectTo]);

  // Show loading spinner while checking auth
  if (isLoading || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-purple-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthGuard;