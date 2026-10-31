import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'mollie-api-typescript';
import {
  PaymentProvider,
  PaymentProviderStatus,
} from './../../interfaces/payment-provider.interface.js';

@Injectable()
export class MolliePaymentProvider implements PaymentProvider {
  private readonly mollie: Client;

  constructor(configService: ConfigService) {
    this.mollie = new Client({
      security: {
        apiKey: configService.getOrThrow<string>('MOLLIE_API_KEY'),
      },
    });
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
    const payment = await this.mollie.payments.create({
      paymentRequest: {
        description: params.description,
        amount: {
          currency: 'EUR',
          value: (params.amountInCents / 100).toFixed(2),
        },
        redirectUrl: params.redirectUrl,
        cancelUrl: params.cancelUrl,
        webhookUrl: params.webhookUrl,
        metadata: {
          purchaseId: params.purchaseId,
        },
      },
      idempotencyKey: params.idempotencyKey,
    });

    const checkoutUrl = payment.links?.checkout?.href;

    if (!checkoutUrl) {
      throw new Error('Mollie did not return a checkout URL');
    }

    return {
      paymentId: payment.id,
      checkoutUrl,
    };
  }

  async getPayment(paymentId: string): Promise<{
    paymentId: string;
    status: PaymentProviderStatus;
    amountInCents: number;
    currency: string;
  }> {
    const payment = await this.mollie.payments.get({
      paymentId,
    });

    return {
      paymentId: payment.id,
      status: payment.status as PaymentProviderStatus,
      amountInCents: Math.round(Number(payment.amount.value) * 100),
      currency: payment.amount.currency,
    };
  }
}
