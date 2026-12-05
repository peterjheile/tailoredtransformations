import 'server-only';

import { cache } from 'react';
import { redirect } from 'next/navigation';

import type { authClient } from './auth-client';
import { authenticatedFetch, getRequestCookie } from './api/server';

type Session = typeof authClient.$Infer.Session;

export const getSession = cache(async (): Promise<Session | null> => {
  const cookie = await getRequestCookie();

  if (!cookie) {
    return null;
  }

  const response = await authenticatedFetch('auth/get-session', {
    method: 'GET',
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to retrieve authentication session.');
  }

  return response.json();
});

export async function requireAdminRole() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  if (session.user.role !== 'admin') {
    redirect('/admin/unauthorized');
  }

  return session;
}

export async function requireAdmin() {
  const session = await requireAdminRole();

  if (session.user.twoFactorEnabled !== true) {
    redirect('/admin/setup-two-factor');
  }

  return session;
}
