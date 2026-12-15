import { describe, expect, it } from '@jest/globals';
import { getStripeConfig } from './stripe.config.js';

describe('getStripeConfig', () => {
  const validSecrets = {
    STRIPE_SECRET_KEY: 'sk_test_example_secret_key',
    STRIPE_WEBHOOK_SECRET: 'whsec_example_webhook_secret',
  };

  it('returns Stripe configuration when Stripe is selected', () => {
    expect(getStripeConfig('stripe', validSecrets)).toEqual({
      secretKey: validSecrets.STRIPE_SECRET_KEY,
      webhookSecret: validSecrets.STRIPE_WEBHOOK_SECRET,
    });
  });

  it('returns undefined when mock is selected without Stripe secrets', () => {
    expect(getStripeConfig('mock', {})).toBeUndefined();
  });

  it('ignores Stripe secrets when mock is selected', () => {
    expect(getStripeConfig('mock', validSecrets)).toBeUndefined();
  });

  it('rejects a missing Stripe secret key', () => {
    expect(() =>
      getStripeConfig('stripe', {
        STRIPE_WEBHOOK_SECRET: validSecrets.STRIPE_WEBHOOK_SECRET,
      }),
    ).toThrow('STRIPE_SECRET_KEY environment variable is required');
  });

  it('rejects an empty Stripe secret key', () => {
    expect(() =>
      getStripeConfig('stripe', {
        ...validSecrets,
        STRIPE_SECRET_KEY: '',
      }),
    ).toThrow('STRIPE_SECRET_KEY environment variable is required');
  });

  it('rejects a whitespace-only Stripe secret key', () => {
    expect(() =>
      getStripeConfig('stripe', {
        ...validSecrets,
        STRIPE_SECRET_KEY: '   ',
      }),
    ).toThrow('STRIPE_SECRET_KEY environment variable is required');
  });

  it('rejects a missing Stripe webhook secret', () => {
    expect(() =>
      getStripeConfig('stripe', {
        STRIPE_SECRET_KEY: validSecrets.STRIPE_SECRET_KEY,
      }),
    ).toThrow('STRIPE_WEBHOOK_SECRET environment variable is required');
  });

  it('rejects an empty Stripe webhook secret', () => {
    expect(() =>
      getStripeConfig('stripe', {
        ...validSecrets,
        STRIPE_WEBHOOK_SECRET: '',
      }),
    ).toThrow('STRIPE_WEBHOOK_SECRET environment variable is required');
  });

  it('rejects a whitespace-only Stripe webhook secret', () => {
    expect(() =>
      getStripeConfig('stripe', {
        ...validSecrets,
        STRIPE_WEBHOOK_SECRET: '   ',
      }),
    ).toThrow('STRIPE_WEBHOOK_SECRET environment variable is required');
  });

  it('trims both Stripe secrets', () => {
    expect(
      getStripeConfig('stripe', {
        STRIPE_SECRET_KEY: ` ${validSecrets.STRIPE_SECRET_KEY} `,
        STRIPE_WEBHOOK_SECRET: ` ${validSecrets.STRIPE_WEBHOOK_SECRET} `,
      }),
    ).toEqual({
      secretKey: validSecrets.STRIPE_SECRET_KEY,
      webhookSecret: validSecrets.STRIPE_WEBHOOK_SECRET,
    });
  });
});
