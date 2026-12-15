import { getCookieDomain } from './cookie.config.js';

describe('getCookieDomain', () => {
  it('should return undefined when COOKIE_DOMAIN is missing', () => {
    expect(getCookieDomain({})).toBeUndefined();
  });

  it('should return undefined when COOKIE_DOMAIN is empty', () => {
    expect(getCookieDomain({ COOKIE_DOMAIN: '' })).toBeUndefined();
  });

  it('should trim whitespace', () => {
    expect(getCookieDomain({ COOKIE_DOMAIN: ' example.com ' })).toBe(
      'example.com',
    );
  });

  it('should accept a subdomain', () => {
    expect(getCookieDomain({ COOKIE_DOMAIN: 'api.example.com' })).toBe(
      'api.example.com',
    );
  });

  it('should accept a leading dot', () => {
    expect(getCookieDomain({ COOKIE_DOMAIN: '.example.com' })).toBe(
      '.example.com',
    );
  });

  it.each([
    'https://example.com',
    'example.com/path',
    'example.com:3000',
    'example..com',
    '-example.com',
    'example-.com',
    'example.com.',
    'example com',
    '*example.com',
  ])('should reject invalid domain: %s', (domain) => {
    expect(() => getCookieDomain({ COOKIE_DOMAIN: domain })).toThrow(
      'COOKIE_DOMAIN must be a valid domain name',
    );
  });
});
