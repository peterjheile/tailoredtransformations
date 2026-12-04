import { admin, twoFactor } from 'better-auth/plugins';

export function createAuthOptions() {
  return {
    appName: 'Tailored Transformations',

    basePath: '/api/auth',

    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
    },

    session: {
      expiresIn: 60 * 60 * 24,
      disableSessionRefresh: true,
      freshAge: 60 * 15,

      cookieCache: {
        enabled: false,
      },
    },

    plugins: [
      admin({
        defaultRole: 'user',
        adminRoles: ['admin'],
      }),
      twoFactor({
        issuer: 'Tailored Transformations',
        skipVerificationOnEnable: false,

        totpOptions: {
          digits: 6,
          period: 30,
        },

        backupCodeOptions: {
          amount: 10,
          length: 10,
          storeBackupCodes: 'encrypted',
        },
      }),
    ],
  };
}
