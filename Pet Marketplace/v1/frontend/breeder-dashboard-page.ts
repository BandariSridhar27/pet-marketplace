'use client';

import AuthGuard from '@/components/auth/AuthGuard';
import BreederDashboard from '@/components/breeder/BreederDashboard';

export default function BreederDashboardPage() {
  return (
    <AuthGuard requireAuth={true} requireRole={['breeder']}>
      <BreederDashboard />
    </AuthGuard>
  );
}