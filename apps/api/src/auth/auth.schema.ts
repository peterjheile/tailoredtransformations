import { betterAuth } from 'better-auth';
import { createAuthOptions } from './auth.options.js';

export const auth = betterAuth(createAuthOptions());
