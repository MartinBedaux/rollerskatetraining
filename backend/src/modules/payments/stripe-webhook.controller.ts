import * as common from '@nestjs/common';
import type { Request } from 'express';
import Stripe from 'stripe';
import { PaymentsService } from './payments.service.js';
import { PinoLogger } from 'nestjs-pino';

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
    const secretKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!secretKey || !webhookSecret) {
      throw new common.InternalServerErrorException('Stripe is not configured');
    }

    if (!signature || !request.rawBody) {
      throw new common.BadRequestException(
        'Missing Stripe signature or raw request body',
      );
    }

    const stripe = new Stripe(secretKey);

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        request.rawBody,
        signature,
        webhookSecret,
      );
    } catch {
      throw new common.BadRequestException('Invalid Stripe webhook signature');
    }

    if (
      event.type === 'checkout.session.async_payment_failed' ||
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object;

      if (
        session.metadata?.purchaseId &&
        session.client_reference_id === session.metadata.purchaseId
      ) {
        if (event.type === 'checkout.session.async_payment_failed') {
          await this.paymentsService.handleFailedWebhook(
            session.id,
            Number(session.metadata?.purchaseId),
            session.amount_total ?? 0,
            (session.currency ?? '').toUpperCase(),
          );
        } else {
          await this.paymentsService.handleWebhook(
            session.id,
            Number(session.metadata?.purchaseId),
          );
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
