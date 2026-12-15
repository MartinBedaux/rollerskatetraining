import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import type {
  PaymentProvider,
  PaymentProviderStatus,
} from '../../interfaces/payment-provider.interface.js';
import { STRIPE_CONFIG } from '#app/config/app.config.js';

@Injectable()
export class StripePaymentProvider implements PaymentProvider {
  private readonly stripe: Stripe;

  constructor() {
    if (!STRIPE_CONFIG) {
      throw new Error('Stripe payment provider is not configured');
    }

    this.stripe = new Stripe(STRIPE_CONFIG.secretKey);
  }

  async createPayment(params: {
    purchaseId: number;
    amountInCents: number;
    description: string;
    redirectUrl: string;
    cancelUrl: string;
    idempotencyKey: string;
  }): Promise<{ paymentId: string; checkoutUrl: string }> {
    const session = await this.stripe.checkout.sessions.create(
      {
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: 'eur',
              product_data: {
                name: params.description,
              },
              unit_amount: params.amountInCents,
            },
            quantity: 1,
          },
        ],
        success_url: params.redirectUrl,
        cancel_url: params.cancelUrl,
        client_reference_id: String(params.purchaseId),
        metadata: {
          purchaseId: String(params.purchaseId),
        },
      },
      {
        idempotencyKey: params.idempotencyKey,
      },
    );

    if (!session.url) {
      throw new Error('Stripe did not return a checkout URL');
    }

    return {
      paymentId: session.id,
      checkoutUrl: session.url,
    };
  }

  async getPayment(paymentId: string): Promise<{
    paymentId: string;
    status: PaymentProviderStatus;
    amountInCents: number;
    currency: string;
  }> {
    const session = await this.stripe.checkout.sessions.retrieve(paymentId);

    let status: PaymentProviderStatus;

    if (session.payment_status === 'paid') {
      status = 'paid';
    } else if (
      session.payment_status === 'no_payment_required' &&
      session.status === 'complete'
    ) {
      status = 'no_payment_required';
    } else if (session.status === 'expired') {
      status = 'expired';
    } else if (session.status === 'complete') {
      status = 'pending';
    } else {
      status = 'open';
    }

    return {
      paymentId: session.id,
      status,
      amountInCents: session.amount_total ?? 0,
      currency: (session.currency ?? 'eur').toUpperCase(),
    };
  }
}
