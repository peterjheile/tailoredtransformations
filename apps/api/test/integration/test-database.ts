import type { PrismaClient } from '@tailoredtransformations/database';

export async function cleanTestDatabase(prisma: PrismaClient) {
  const result = await prisma.$queryRaw<{ database: string }[]>`
    SELECT current_database() AS database
  `;

  if (result[0]?.database !== 'tailoredtransformations_test') {
    throw new Error('Refusing to clean a non-test database.');
  }

  await prisma.$transaction([
    prisma.service.deleteMany(),
    prisma.twoFactor.deleteMany(),
    prisma.session.deleteMany(),
    prisma.account.deleteMany(),
    prisma.verification.deleteMany(),
    prisma.user.deleteMany(),
  ]);
  
}
