import { admin } from 'better-auth/plugins';

export function createAuthOptions() {
  return {
    appName: 'Tailored Transformations',

    basePath: '/api/auth',

    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
    },

    plugins: [
      admin({
        defaultRole: 'user',
        adminRoles: ['admin'],
      }),
    ],
  };
}
