import * as OTPAuth from 'otpauth';
import request from 'supertest';

type TestAgent = ReturnType<typeof request.agent>;

const origin = 'http://localhost:3000';

export function generateTotp(uri: string): string {
  const totp = OTPAuth.URI.parse(uri);

  if (!(totp instanceof OTPAuth.TOTP)) {
    throw new Error('Invalid TOTP URI.');
  }

  return totp.generate();
}

export async function enrollTwoFactor(agent: TestAgent, password: string) {
  const response = await agent
    .post('/api/auth/two-factor/enable')
    .set('Origin', origin)
    .send({ password })
    .expect(200);

  const totpURI = response.body.totpURI as string;
  const backupCodes = response.body.backupCodes as string[];

  if (!totpURI || !backupCodes?.length) {
    throw new Error('Missing two-factor enrollment data.');
  }

  const code = generateTotp(totpURI);

  await agent
    .post('/api/auth/two-factor/verify-totp')
    .set('Origin', origin)
    .send({
      code,
      trustDevice: false,
    })
    .expect(200);

  return {
    totpURI,
    backupCodes,
  };
}
