import { admin, twoFactor } from 'better-auth/plugins';

export function createAuthOptions() {
  return {
    appName: 'Tailored Transformations',

    basePath: '/api/auth',

    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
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

    rateLimit: {
      enabled: true,
      storage: 'memory' as const,

      window: 60,
      max: 100,

      customRules: {
        '/sign-in/email': {
          window: 60,
          max: 5,
        },

        '/request-password-reset': {
          window: 300,
          max: 3,
        },

        '/reset-password': {
          window: 60,
          max: 5,
        },

        '/change-password': {
          window: 60,
          max: 5,
        },

        '/two-factor/verify-totp': {
          window: 60,
          max: 5,
        },

        '/two-factor/verify-backup-code': {
          window: 60,
          max: 5,
        },
      },
    },
  };
}
