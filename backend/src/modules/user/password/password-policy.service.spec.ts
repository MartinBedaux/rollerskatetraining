/* eslint-disable @typescript-eslint/no-unsafe-call */
import { jest } from '@jest/globals';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';

import { PasswordPolicyService } from './password-policy.service.js';
import { PasswordPolicyError } from './password-policy.errors.js';
import { PASSWORD_POLICY } from './password-policy.js';

describe('PasswordPolicyService', () => {
  let service: PasswordPolicyService;
  let fetchMock: ReturnType<typeof jest.spyOn>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PasswordPolicyService],
    }).compile();

    service = module.get<PasswordPolicyService>(PasswordPolicyService);

    fetchMock = jest.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('validatePassword', () => {
    it('should reject a password that is too short', async () => {
      const password = 'a'.repeat(PASSWORD_POLICY.minLength - 1);

      await expect(service.validatePassword(password)).rejects.toMatchObject({
        response: { code: PasswordPolicyError.TOO_SHORT },
      });

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should reject a password that is too long', async () => {
      const password = 'a'.repeat(PASSWORD_POLICY.maxLength + 1);

      await expect(service.validatePassword(password)).rejects.toMatchObject({
        response: { code: PasswordPolicyError.TOO_LONG },
      });

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should accept a password that is not compromised', async () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      fetchMock.mockResolvedValue(new Response('', { status: 200 }));

      await expect(
        service.validatePassword('a'.repeat(PASSWORD_POLICY.minLength)),
      ).resolves.toBeUndefined();

      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('should reject a known compromised password', async () => {
      // SHA-1 van "password" is 5BAA6, gevolgd door de suffix.
      // We gebruiken hier een geldige lengte zodat de HIBP-controle wordt uitgevoerd.
      const password = 'password'.repeat(2); // 16 tekens

      // De SHA-1 wordt hieronder bewust berekend via dezelfde input als de service.
      const { createHash } = await import('node:crypto');
      const hash = createHash('sha1')
        .update(password, 'utf8')
        .digest('hex')
        .toUpperCase();

      const prefix = hash.slice(0, 5);
      const suffix = hash.slice(5);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      fetchMock.mockResolvedValue(
        new Response(`${suffix}:12345`, { status: 200 }),
      );

      await expect(service.validatePassword(password)).rejects.toMatchObject({
        response: { code: PasswordPolicyError.COMPROMISED },
      });

      expect(fetchMock).toHaveBeenCalledWith(
        `https://api.pwnedpasswords.com/range/${prefix}`,
        expect.objectContaining({
          method: 'GET',
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          headers: expect.objectContaining({
            'Add-Padding': 'true',
          }),
        }),
      );
    });

    it('should return a service unavailable error when HIBP request fails', async () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      fetchMock.mockRejectedValue(new Error('Network error'));

      await expect(
        service.validatePassword('a'.repeat(PASSWORD_POLICY.minLength)),
      ).rejects.toMatchObject({
        response: { code: PasswordPolicyError.SERVICE_UNAVAILABLE },
      });
    });
  });
});
