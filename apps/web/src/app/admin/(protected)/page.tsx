import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth-server';
import AuthLoading from '@/components/auth/auth-loading';

async function AdminDashboard() {
  const { user } = await requireAdmin();

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <p>Welcome, {user.name}.</p>
      <p>{user.email}</p>
      <p>Role: {user.role}</p>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AdminDashboard />
    </Suspense>
  );
}
