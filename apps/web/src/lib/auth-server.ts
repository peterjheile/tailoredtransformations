import 'server-only';

import { cache } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { authClient } from './auth-client';

type Session = typeof authClient.$Infer.Session;

export const getSession = cache(async (): Promise<Session | null> => {
  const apiUrl = process.env.INTERNAL_API_URL;

  if (!apiUrl) {
    throw new Error('INTERNAL_API_URL is not configured.');
  }

  const requestHeaders = await headers();
  const cookie = requestHeaders.get('cookie');

  if (!cookie) {
    return null;
  }

  const response = await fetch(`${apiUrl}/api/auth/get-session`, {
    method: 'GET',
    headers: {
      cookie,
    },
    cache: 'no-store',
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
