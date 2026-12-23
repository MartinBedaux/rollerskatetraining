import { ServiceUnavailableException } from '@nestjs/common';
import { isIP } from 'node:net';

interface ClientIpRequest {
  headers?: unknown;
  ip?: unknown;
  socket?: {
    remoteAddress?: unknown;
  };
}

export function getClientIp(req: ClientIpRequest): string {
  const headers = req.headers;

  if (
    typeof headers === 'object' &&
    headers !== null &&
    'x-real-ip' in headers
  ) {
    const realIp = (headers as Record<string, unknown>)['x-real-ip'];

    if (typeof realIp !== 'string' || !realIp.trim() || !isIP(realIp.trim())) {
      throw new ServiceUnavailableException(
        'Unable to determine client IP address',
      );
    }

    return realIp.trim();
  }

  // Outside production, allow direct local connections without a proxy.
  if (process.env.NODE_ENV !== 'production') {
    const remoteAddress = req.socket?.remoteAddress;

    if (
      typeof remoteAddress === 'string' &&
      remoteAddress.trim() &&
      isIP(remoteAddress.trim())
    ) {
      return remoteAddress.trim();
    }
  }

  throw new ServiceUnavailableException(
    'Unable to determine client IP address',
  );
}
