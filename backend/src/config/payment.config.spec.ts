import { getPaymentProvider } from './payment.config.js';

describe('getPaymentProvider', () => {
  it('accepts stripe', () => {
    expect(getPaymentProvider({ PAYMENT_PROVIDER: 'stripe' })).toBe('stripe');
  });

  it('accepts mock', () => {
    expect(getPaymentProvider({ PAYMENT_PROVIDER: 'mock' })).toBe('mock');
  });

  it('trims whitespace', () => {
    expect(getPaymentProvider({ PAYMENT_PROVIDER: ' stripe ' })).toBe('stripe');
  });

  it('rejects a missing provider', () => {
    expect(() => getPaymentProvider({})).toThrow(
      'PAYMENT_PROVIDER must be either stripe or mock',
    );
  });

  it('rejects an empty provider', () => {
    expect(() => getPaymentProvider({ PAYMENT_PROVIDER: '' })).toThrow(
      'PAYMENT_PROVIDER must be either stripe or mock',
    );
  });

  it('rejects an unsupported provider', () => {
    expect(() => getPaymentProvider({ PAYMENT_PROVIDER: 'mollie' })).toThrow(
      'PAYMENT_PROVIDER must be either stripe or mock',
    );
  });
});
