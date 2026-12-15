import { beforeEach, describe, expect, it, jest } from '@jest/globals';

type MockStripeSession = {
  id: string;
  payment_status: string;
  status: string;
  amount_total: number | null;
  currency: string | null;
};

type MockCreateSession = {
  id: string;
  url: string | null;
};

const stripeConfigMock = {
  secretKey: 'sk_test_12345678901234567890',
  webhookSecret: 'whsec_test_12345678901234567890',
};

jest.unstable_mockModule('#app/config/app.config.js', () => ({
  STRIPE_CONFIG: stripeConfigMock,
}));

const stripeMocks = {
  retrieve: jest.fn<(id: string) => Promise<MockStripeSession>>(),
  create:
    jest.fn<
      (
        params: Record<string, unknown>,
        options: { idempotencyKey: string },
      ) => Promise<MockCreateSession>
    >(),
};

jest.unstable_mockModule('stripe', () => ({
  default: jest.fn().mockImplementation(() => ({
    checkout: {
      sessions: {
        retrieve: stripeMocks.retrieve,
        create: stripeMocks.create,
      },
    },
  })),
}));

const { StripePaymentProvider } = await import('./stripe-payment.provider.js');

describe('StripePaymentProvider', () => {
  let provider: InstanceType<typeof StripePaymentProvider>;

  beforeEach(() => {
    jest.clearAllMocks();

    provider = new StripePaymentProvider();

    Object.defineProperty(provider, 'stripe', {
      value: {
        checkout: {
          sessions: {
            retrieve: stripeMocks.retrieve,
            create: stripeMocks.create,
          },
        },
      },
    });
  });

  describe('createPayment', () => {
    const paymentParams = {
      purchaseId: 42,
      amountInCents: 1500,
      description: 'Credits package 7 - 10 credits',
      redirectUrl: 'https://example.com/success',
      cancelUrl: 'https://example.com/cancel',
      idempotencyKey: 'rst-purchase-42',
    };

    it('should create a Stripe Checkout Session with the correct idempotency key', async () => {
      stripeMocks.create.mockResolvedValue({
        id: 'cs_test_123',
        url: 'https://checkout.stripe.com/test',
      });

      await expect(provider.createPayment(paymentParams)).resolves.toEqual({
        paymentId: 'cs_test_123',
        checkoutUrl: 'https://checkout.stripe.com/test',
      });

      expect(stripeMocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: 'payment',
          client_reference_id: '42',
          metadata: {
            purchaseId: '42',
          },
          success_url: paymentParams.redirectUrl,
          cancel_url: paymentParams.cancelUrl,
        }),
        {
          idempotencyKey: 'rst-purchase-42',
        },
      );
    });

    it('should use the purchase ID as the Stripe idempotency key consistently', async () => {
      stripeMocks.create.mockResolvedValue({
        id: 'cs_test_123',
        url: 'https://checkout.stripe.com/test',
      });

      await provider.createPayment(paymentParams);

      const firstCall = stripeMocks.create.mock.calls[0];

      expect(firstCall?.[1]).toEqual({
        idempotencyKey: 'rst-purchase-42',
      });
    });

    it('should throw when Stripe does not return a checkout URL', async () => {
      stripeMocks.create.mockResolvedValue({
        id: 'cs_test_123',
        url: null,
      });

      await expect(provider.createPayment(paymentParams)).rejects.toThrow(
        'Stripe did not return a checkout URL',
      );
    });

    it('should propagate Stripe API errors', async () => {
      stripeMocks.create.mockRejectedValue(new Error('Stripe API unavailable'));

      await expect(provider.createPayment(paymentParams)).rejects.toThrow(
        'Stripe API unavailable',
      );
    });
  });

  describe('getPayment', () => {
    it('should return paid for a paid session', async () => {
      stripeMocks.retrieve.mockResolvedValue({
        id: 'cs_test_123',
        payment_status: 'paid',
        status: 'complete',
        amount_total: 1500,
        currency: 'eur',
      });

      await expect(provider.getPayment('cs_test_123')).resolves.toEqual({
        paymentId: 'cs_test_123',
        status: 'paid',
        amountInCents: 1500,
        currency: 'EUR',
      });
    });

    it('should return no_payment_required for a completed session without payment', async () => {
      stripeMocks.retrieve.mockResolvedValue({
        id: 'cs_test_123',
        payment_status: 'no_payment_required',
        status: 'complete',
        amount_total: 0,
        currency: 'eur',
      });

      await expect(provider.getPayment('cs_test_123')).resolves.toEqual({
        paymentId: 'cs_test_123',
        status: 'no_payment_required',
        amountInCents: 0,
        currency: 'EUR',
      });
    });

    it('should return open for an incomplete session without payment', async () => {
      stripeMocks.retrieve.mockResolvedValue({
        id: 'cs_test_123',
        payment_status: 'no_payment_required',
        status: 'open',
        amount_total: 0,
        currency: 'eur',
      });

      await expect(provider.getPayment('cs_test_123')).resolves.toEqual({
        paymentId: 'cs_test_123',
        status: 'open',
        amountInCents: 0,
        currency: 'EUR',
      });
    });

    it('should return expired for an expired session', async () => {
      stripeMocks.retrieve.mockResolvedValue({
        id: 'cs_test_123',
        payment_status: 'unpaid',
        status: 'expired',
        amount_total: 1500,
        currency: 'eur',
      });

      await expect(provider.getPayment('cs_test_123')).resolves.toMatchObject({
        status: 'expired',
      });
    });

    it('should return pending for a completed session with an unpaid payment', async () => {
      stripeMocks.retrieve.mockResolvedValue({
        id: 'cs_test_123',
        payment_status: 'unpaid',
        status: 'complete',
        amount_total: 1500,
        currency: 'eur',
      });

      await expect(provider.getPayment('cs_test_123')).resolves.toMatchObject({
        status: 'pending',
      });
    });

    it('should return open for an open session with an unpaid payment', async () => {
      stripeMocks.retrieve.mockResolvedValue({
        id: 'cs_test_123',
        payment_status: 'unpaid',
        status: 'open',
        amount_total: 1500,
        currency: 'eur',
      });

      await expect(provider.getPayment('cs_test_123')).resolves.toMatchObject({
        status: 'open',
      });
    });

    it('should default missing amount and currency safely', async () => {
      stripeMocks.retrieve.mockResolvedValue({
        id: 'cs_test_123',
        payment_status: 'unpaid',
        status: 'open',
        amount_total: null,
        currency: null,
      });

      await expect(provider.getPayment('cs_test_123')).resolves.toEqual({
        paymentId: 'cs_test_123',
        status: 'open',
        amountInCents: 0,
        currency: 'EUR',
      });
    });
  });
});
