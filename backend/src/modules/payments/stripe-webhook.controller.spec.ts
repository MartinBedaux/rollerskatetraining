import { jest } from '@jest/globals';
import { BadRequestException } from '@nestjs/common';

const stripeConfigMock = {
  secretKey: 'sk_test_12345678901234567890',
  webhookSecret: 'whsec_test_12345678901234567890',
};

jest.unstable_mockModule('#app/config/app.config.js', () => ({
  STRIPE_CONFIG: stripeConfigMock,
  FRONTEND_URL: 'https://example.com',
  PAYMENT_PROVIDER: 'stripe',
}));

const constructEventMock = jest.fn();

jest.unstable_mockModule('stripe', () => ({
  default: jest.fn().mockImplementation(() => ({
    webhooks: {
      constructEvent: constructEventMock,
    },
  })),
}));

const { StripeWebhookController } =
  await import('./stripe-webhook.controller.js');

describe('StripeWebhookController', () => {
  const paymentsServiceMock = {
    handleWebhook:
      jest.fn<(paymentId: string, purchaseId: number) => Promise<void>>(),
    handleFailedWebhook:
      jest.fn<
        (
          paymentId: string,
          purchaseId: number,
          amountInCents: number,
          currency: string,
        ) => Promise<void>
      >(),
  };

  const loggerMock = {
    warn: jest.fn(),
  };

  let controller: InstanceType<typeof StripeWebhookController>;

  const request = {
    rawBody: Buffer.from('stripe-payload'),
  };

  const signature = 'stripe-signature';

  const createEvent = (
    type: string,
    overrides: Record<string, unknown> = {},
  ) => ({
    id: 'evt_test_123',
    type,
    data: {
      object: {
        id: 'cs_test_123',
        metadata: { purchaseId: '42' },
        client_reference_id: '42',
        amount_total: 1500,
        currency: 'eur',
        ...overrides,
      },
    },
  });

  beforeEach(() => {
    jest.clearAllMocks();

    paymentsServiceMock.handleWebhook.mockResolvedValue(undefined);
    paymentsServiceMock.handleFailedWebhook.mockResolvedValue(undefined);

    constructEventMock.mockReturnValue(
      createEvent('checkout.session.completed'),
    );

    controller = new StripeWebhookController(
      paymentsServiceMock as never,
      loggerMock as never,
    );
  });

  it('should reject requests without a signature', async () => {
    await expect(
      controller.handleWebhook(request as never, ''),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should reject requests without a raw body', async () => {
    await expect(
      controller.handleWebhook({} as never, signature),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should reject invalid Stripe signatures', async () => {
    constructEventMock.mockImplementation(() => {
      throw new Error('Invalid signature');
    });

    await expect(
      controller.handleWebhook(request as never, signature),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should verify the webhook using the configured secret and raw body', async () => {
    await controller.handleWebhook(request as never, signature);

    expect(constructEventMock).toHaveBeenCalledWith(
      request.rawBody,
      signature,
      stripeConfigMock.webhookSecret,
    );
  });

  it('should handle completed checkout sessions', async () => {
    await controller.handleWebhook(request as never, signature);

    expect(paymentsServiceMock.handleWebhook).toHaveBeenCalledWith(
      'cs_test_123',
      42,
    );
  });

  it('should handle asynchronously succeeded checkout sessions', async () => {
    constructEventMock.mockReturnValue(
      createEvent('checkout.session.async_payment_succeeded'),
    );

    await controller.handleWebhook(request as never, signature);

    expect(paymentsServiceMock.handleWebhook).toHaveBeenCalledWith(
      'cs_test_123',
      42,
    );
  });

  it('should handle expired checkout sessions', async () => {
    constructEventMock.mockReturnValue(createEvent('checkout.session.expired'));

    await controller.handleWebhook(request as never, signature);

    expect(paymentsServiceMock.handleWebhook).toHaveBeenCalledWith(
      'cs_test_123',
      42,
    );
  });

  it('should handle asynchronously failed checkout sessions', async () => {
    constructEventMock.mockReturnValue(
      createEvent('checkout.session.async_payment_failed'),
    );

    await controller.handleWebhook(request as never, signature);

    expect(paymentsServiceMock.handleFailedWebhook).toHaveBeenCalledWith(
      'cs_test_123',
      42,
      1500,
      'EUR',
    );
  });

  it('should ignore invalid purchase IDs', async () => {
    constructEventMock.mockReturnValue(
      createEvent('checkout.session.completed', {
        metadata: { purchaseId: 'abc' },
        client_reference_id: 'abc',
      }),
    );

    await controller.handleWebhook(request as never, signature);

    expect(paymentsServiceMock.handleWebhook).not.toHaveBeenCalled();
    expect(loggerMock.warn).toHaveBeenCalled();
  });

  it('should ignore zero and negative purchase IDs', async () => {
    for (const purchaseId of ['0', '-42']) {
      jest.clearAllMocks();

      constructEventMock.mockReturnValue(
        createEvent('checkout.session.completed', {
          metadata: { purchaseId },
          client_reference_id: purchaseId,
        }),
      );

      await controller.handleWebhook(request as never, signature);

      expect(paymentsServiceMock.handleWebhook).not.toHaveBeenCalled();
      expect(loggerMock.warn).toHaveBeenCalled();
    }
  });

  it('should ignore mismatched purchase references', async () => {
    constructEventMock.mockReturnValue(
      createEvent('checkout.session.completed', {
        client_reference_id: '99',
      }),
    );

    await controller.handleWebhook(request as never, signature);

    expect(paymentsServiceMock.handleWebhook).not.toHaveBeenCalled();
    expect(loggerMock.warn).toHaveBeenCalled();
  });

  it('should ignore unsupported event types', async () => {
    constructEventMock.mockReturnValue(createEvent('payment_intent.succeeded'));

    await controller.handleWebhook(request as never, signature);

    expect(paymentsServiceMock.handleWebhook).not.toHaveBeenCalled();
    expect(paymentsServiceMock.handleFailedWebhook).not.toHaveBeenCalled();
    expect(loggerMock.warn).toHaveBeenCalled();
  });

  it('should return received true for a valid webhook', async () => {
    await expect(
      controller.handleWebhook(request as never, signature),
    ).resolves.toEqual({ received: true });
  });
});
