import { getFrontendUrl } from './frontend.config.js';

describe('getFrontendUrl', () => {
  it('returns the origin of a valid HTTPS URL', () => {
    expect(getFrontendUrl({ FRONTEND_URL: 'https://example.com' })).toBe(
      'https://example.com',
    );
  });

  it('trims whitespace', () => {
    expect(getFrontendUrl({ FRONTEND_URL: ' https://example.com ' })).toBe(
      'https://example.com',
    );
  });

  it('allows HTTP outside production', () => {
    expect(
      getFrontendUrl({
        FRONTEND_URL: 'http://localhost:3000',
        NODE_ENV: 'development',
      }),
    ).toBe('http://localhost:3000');
  });

  it('rejects a missing URL', () => {
    expect(() => getFrontendUrl({})).toThrow(
      'FRONTEND_URL environment variable is required',
    );
  });

  it('rejects an empty URL', () => {
    expect(() => getFrontendUrl({ FRONTEND_URL: '' })).toThrow(
      'FRONTEND_URL environment variable is required',
    );
  });

  it('rejects an invalid URL', () => {
    expect(() => getFrontendUrl({ FRONTEND_URL: 'not-a-url' })).toThrow(
      'FRONTEND_URL must be a valid URL',
    );
  });

  it('rejects a URL with a path', () => {
    expect(() =>
      getFrontendUrl({ FRONTEND_URL: 'https://example.com/app' }),
    ).toThrow('FRONTEND_URL must be a valid HTTP(S) origin');
  });

  it('rejects credentials in the URL', () => {
    expect(() =>
      getFrontendUrl({ FRONTEND_URL: 'https://user:pass@example.com' }),
    ).toThrow('FRONTEND_URL must be a valid HTTP(S) origin');
  });

  it('rejects query parameters', () => {
    expect(() =>
      getFrontendUrl({ FRONTEND_URL: 'https://example.com?foo=bar' }),
    ).toThrow('FRONTEND_URL must be a valid HTTP(S) origin');
  });

  it('rejects fragments', () => {
    expect(() =>
      getFrontendUrl({ FRONTEND_URL: 'https://example.com#section' }),
    ).toThrow('FRONTEND_URL must be a valid HTTP(S) origin');
  });

  it('rejects HTTP in production', () => {
    expect(() =>
      getFrontendUrl({
        FRONTEND_URL: 'http://example.com',
        NODE_ENV: 'production',
      }),
    ).toThrow('FRONTEND_URL must use HTTPS in production');
  });

  it('allows HTTPS in production', () => {
    expect(
      getFrontendUrl({
        FRONTEND_URL: 'https://example.com',
        NODE_ENV: 'production',
      }),
    ).toBe('https://example.com');
  });
});
