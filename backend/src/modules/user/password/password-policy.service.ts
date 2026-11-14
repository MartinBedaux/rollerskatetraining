import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';

import { PASSWORD_POLICY, getPasswordLength } from './password-policy.js';
import { PasswordPolicyError } from './password-policy.errors.js';

const HIBP_API_URL = 'https://api.pwnedpasswords.com/range/';
const HIBP_TIMEOUT_MS = 5000;

@Injectable()
export class PasswordPolicyService {
  async validatePassword(password: string): Promise<void> {
    const length = getPasswordLength(password);

    if (length < PASSWORD_POLICY.minLength) {
      throw new BadRequestException({
        code: PasswordPolicyError.TOO_SHORT,
      });
    }

    if (length > PASSWORD_POLICY.maxLength) {
      throw new BadRequestException({
        code: PasswordPolicyError.TOO_LONG,
      });
    }

    await this.checkPwnedPassword(password);
  }

  private async checkPwnedPassword(password: string): Promise<void> {
    const passwordHash = createHash('sha1')
      .update(password, 'utf8')
      .digest('hex')
      .toUpperCase();

    const prefix = passwordHash.slice(0, 5);
    const suffix = passwordHash.slice(5);

    let responseText: string;

    try {
      const response = await fetch(`${HIBP_API_URL}${prefix}`, {
        method: 'GET',
        headers: {
          'Add-Padding': 'true',
          'User-Agent': 'RST-Password-Policy/1.0',
        },
        signal: AbortSignal.timeout(HIBP_TIMEOUT_MS),
      });

      if (!response.ok) {
        throw new Error('HIBP request failed');
      }

      responseText = await response.text();
    } catch {
      throw new ServiceUnavailableException({
        code: PasswordPolicyError.SERVICE_UNAVAILABLE,
      });
    }

    const isCompromised = responseText.split(/\r?\n/).some((line) => {
      const [returnedSuffix, count] = line.trim().split(':');

      return returnedSuffix === suffix && Number(count) > 0;
    });

    if (isCompromised) {
      throw new BadRequestException({
        code: PasswordPolicyError.COMPROMISED,
      });
    }
  }
}
