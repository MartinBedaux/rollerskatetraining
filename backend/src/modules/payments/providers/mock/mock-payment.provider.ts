/* eslint-disable @typescript-eslint/require-await */
import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import type {
  PaymentProvider,
  PaymentProviderStatus,
} from '../../interfaces/payment-provider.interface.js';

type MockPayment = {
  amountInCents: number;
  currency: string;
  status: PaymentProviderStatus;
};

@Injectable()
export class MockPaymentProvider implements PaymentProvider {
  private readonly payments = new Map<string, MockPayment>();
  private readonly frontendUrl: string;

  constructor(configService: ConfigService) {
    this.frontendUrl = configService.getOrThrow<string>('FRONTEND_URL');
  }

  async createPayment(params: {
    purchaseId: number;
    amountInCents: number;
    description: string;
    redirectUrl: string;
    cancelUrl: string;
    webhookUrl: string;
    idempotencyKey: string;
  }): Promise<{ paymentId: string; checkoutUrl: string }> {
    const paymentId = `mock_${randomUUID()}`;

    this.payments.set(paymentId, {
      amountInCents: params.amountInCents,
      currency: 'EUR',
      status: 'open',
    });

    return {
      paymentId,
      checkoutUrl: `${this.frontendUrl}/shop/payment/mock?purchaseId=${params.purchaseId}`,
    };
  }

  async getPayment(paymentId: string): Promise<{
    paymentId: string;
    status: PaymentProviderStatus;
    amountInCents: number;
    currency: string;
  }> {
    const payment = this.payments.get(paymentId);

    if (!payment) {
      throw new NotFoundException('Mock payment not found');
    }

    return {
      paymentId,
      status: payment.status,
      amountInCents: payment.amountInCents,
      currency: payment.currency,
    };
  }

  setPaymentProviderStatus(paymentId: string, status: 'paid' | 'failed'): void {
    const payment = this.payments.get(paymentId);

    if (!payment) {
      throw new NotFoundException('Mock payment not found');
    }

    if (payment.status !== 'open') {
      throw new Error('Mock payment has already been processed');
    }

    payment.status = status;
  }
}
