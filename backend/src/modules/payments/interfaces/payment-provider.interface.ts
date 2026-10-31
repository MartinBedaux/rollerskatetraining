export type PaymentProviderStatus =
  | 'open'
  | 'pending'
  | 'authorized'
  | 'paid'
  | 'canceled'
  | 'expired'
  | 'failed';

export interface PaymentProvider {
  createPayment(params: {
    purchaseId: number;
    amountInCents: number;
    description: string;
    redirectUrl: string;
    cancelUrl: string;
    webhookUrl: string;
    idempotencyKey: string;
  }): Promise<{
    paymentId: string;
    checkoutUrl: string;
  }>;

  getPayment(paymentId: string): Promise<{
    paymentId: string;
    status: PaymentProviderStatus;
    amountInCents: number;
    currency: string;
  }>;
}
