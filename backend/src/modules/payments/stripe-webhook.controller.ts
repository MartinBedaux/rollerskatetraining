import * as common from '@nestjs/common';
import type { Request } from 'express';
import Stripe from 'stripe';
import { PaymentsService } from './payments.service.js';
import { PinoLogger } from 'nestjs-pino';
import { STRIPE_CONFIG } from '#app/config/app.config.js';

@common.Controller('payments/stripe')
export class StripeWebhookController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly logger: PinoLogger,
  ) {}

  @common.Post('webhook')
  @common.HttpCode(200)
  async handleWebhook(
    @common.Req() request: common.RawBodyRequest<Request>,
    @common.Headers('stripe-signature') signature: string,
  ) {
    if (!STRIPE_CONFIG) {
      throw new common.InternalServerErrorException('Stripe is not configured');
    }

    if (!signature || !request.rawBody) {
      throw new common.BadRequestException(
        'Missing Stripe signature or raw request body',
      );
    }

    const stripe = new Stripe(STRIPE_CONFIG.secretKey);

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        request.rawBody,
        signature,
        STRIPE_CONFIG.webhookSecret,
      );
    } catch {
      throw new common.BadRequestException('Invalid Stripe webhook signature');
    }

    if (
      event.type === 'checkout.session.async_payment_failed' ||
      event.type === 'checkout.session.expired' ||
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object;

      const purchaseId = Number(session.metadata?.purchaseId);

      if (
        Number.isSafeInteger(purchaseId) &&
        purchaseId > 0 &&
        session.client_reference_id === session.metadata?.purchaseId
      ) {
        if (event.type === 'checkout.session.async_payment_failed') {
          await this.paymentsService.handleFailedWebhook(
            session.id,
            purchaseId,
            session.amount_total ?? 0,
            (session.currency ?? '').toUpperCase(),
          );
        } else {
          await this.paymentsService.handleWebhook(session.id, purchaseId);
        }
      } else {
        this.logger.warn(
          { eventType: event.type, eventId: event.id, sessionId: session.id },
          'Ignoring Stripe webhook: missing or mismatched purchase reference',
        );
      }
    } else {
      this.logger.warn(
        { eventType: event.type, eventId: event.id },
        'Ignoring unsupported Stripe webhook event',
      );
    }

    return { received: true };
  }
}
