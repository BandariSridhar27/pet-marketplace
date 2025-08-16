'use client';

import AuthGuard from '@/components/auth/AuthGuard';
import UserDashboard from '@/components/user/UserDashboard';
import Header from '@/components/common/Header';

export default function DashboardPage() {
  return (
    <AuthGuard requireAuth={true} requireRole={['buyer']}>
      <div>
        <Header />
        <UserDashboard />
      </div>
    </AuthGuard>
  );
}