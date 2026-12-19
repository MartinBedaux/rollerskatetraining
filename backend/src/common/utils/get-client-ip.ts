import { ServiceUnavailableException } from '@nestjs/common';
import { isIP } from 'node:net';

export function getClientIp(req: { headers?: unknown }): string {
  const headers = req.headers;

  if (
    typeof headers !== 'object' ||
    headers === null ||
    !('x-real-ip' in headers)
  ) {
    throw new ServiceUnavailableException(
      'Unable to determine client IP address',
    );
  }

  const realIp = headers['x-real-ip'];

  if (typeof realIp !== 'string' || !realIp.trim() || !isIP(realIp.trim())) {
    throw new ServiceUnavailableException(
      'Unable to determine client IP address',
    );
  }

  return realIp.trim();
}
