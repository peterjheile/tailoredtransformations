import { randomUUID } from 'node:crypto';

import type { CreateServiceDto } from '../../src/services/dto/create-service.dto.js';

type ServicePayload = {
  [K in keyof CreateServiceDto]: CreateServiceDto[K];
};

export function createServicePayload(
  overrides: Partial<ServicePayload> = {},
): ServicePayload {
  return {
    slug: `test-service-${randomUUID()}`,
    title: 'Test Advisory Service',
    shortTitle: 'Advisory',
    tagline: 'Helping organizations navigate change.',
    audience: 'Executives and leadership teams.',
    icon: 'compass',

    summary: 'A test service for executive advising.',
    fit: 'Organizations seeking strategic clarity.',

    needs: ['Strategic direction', 'Leadership alignment'],

    approach: [
      {
        title: 'Understand',
        body: 'Understand the organization and its needs.',
      },
    ],

    offerings: {
      heading: 'Services include',
      items: ['Strategic planning', 'Decision support'],
    },

    formats: [
      {
        name: 'Strategy session',
        length: '90 minutes',
        summary: 'A focused strategic discussion.',
        includes: ['Written recommendations'],
      },
    ],

    idealClients: ['Executives'],
    outcomes: ['Improved strategic clarity'],

    seo: {
      title: 'Test Advisory Service',
      description: 'A test service for executive advising.',
    },

    ...overrides,
  };
}
