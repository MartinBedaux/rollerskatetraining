import { describe, expect, it } from '@jest/globals';
import { ServiceUnavailableException } from '@nestjs/common';

import { getClientIp } from './get-client-ip.js';

describe('getClientIp', () => {
  describe('valid IP addresses', () => {
    it('should return a valid IPv4 address', () => {
      const req = {
        headers: {
          'x-real-ip': '203.0.113.10',
        },
      };

      expect(getClientIp(req)).toBe('203.0.113.10');
    });

    it('should return a valid IPv6 address', () => {
      const req = {
        headers: {
          'x-real-ip': '2001:db8::1',
        },
      };

      expect(getClientIp(req)).toBe('2001:db8::1');
    });

    it('should trim whitespace from the IP address', () => {
      const req = {
        headers: {
          'x-real-ip': ' 203.0.113.10 ',
        },
      };

      expect(getClientIp(req)).toBe('203.0.113.10');
    });
  });

  describe('invalid or missing headers', () => {
    it('should throw ServiceUnavailableException when headers are missing', () => {
      expect(() => getClientIp({})).toThrow(ServiceUnavailableException);
    });

    it('should throw ServiceUnavailableException when headers are null', () => {
      expect(() => getClientIp({ headers: null })).toThrow(
        ServiceUnavailableException,
      );
    });

    it('should throw ServiceUnavailableException when X-Real-IP is missing', () => {
      expect(() =>
        getClientIp({
          headers: {},
        }),
      ).toThrow(ServiceUnavailableException);
    });

    it('should throw ServiceUnavailableException when X-Real-IP is empty', () => {
      expect(() =>
        getClientIp({
          headers: {
            'x-real-ip': '',
          },
        }),
      ).toThrow(ServiceUnavailableException);
    });

    it('should throw ServiceUnavailableException when X-Real-IP contains only whitespace', () => {
      expect(() =>
        getClientIp({
          headers: {
            'x-real-ip': '   ',
          },
        }),
      ).toThrow(ServiceUnavailableException);
    });

    it('should throw ServiceUnavailableException when X-Real-IP is not a string', () => {
      expect(() =>
        getClientIp({
          headers: {
            'x-real-ip': 123,
          },
        }),
      ).toThrow(ServiceUnavailableException);
    });

    it('should throw ServiceUnavailableException when X-Real-IP is not a valid IP address', () => {
      expect(() =>
        getClientIp({
          headers: {
            'x-real-ip': 'not-an-ip-address',
          },
        }),
      ).toThrow(ServiceUnavailableException);
    });

    it('should throw ServiceUnavailableException when X-Real-IP contains an invalid IPv4 address', () => {
      expect(() =>
        getClientIp({
          headers: {
            'x-real-ip': '999.999.999.999',
          },
        }),
      ).toThrow(ServiceUnavailableException);
    });

    it('should throw ServiceUnavailableException when X-Real-IP contains an invalid IPv6 address', () => {
      expect(() =>
        getClientIp({
          headers: {
            'x-real-ip': '2001:db8:::1',
          },
        }),
      ).toThrow(ServiceUnavailableException);
    });
  });
});
