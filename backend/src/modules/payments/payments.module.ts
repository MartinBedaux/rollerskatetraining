import { InternalServerErrorException, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { CreditsModule } from '../credits/credits.module.js';
import { ShopModule } from '../shop/shop.module.js';
import { MockPaymentProvider } from './providers/mock/mock-payment.provider.js';
import { MockPaymentsController } from './mock-payments.controller.js';
import { PAYMENT_PROVIDER_TOKEN } from './constants/payment-provider.token.js';
import { StripePaymentProvider } from './providers/stripe/stripe-payment.provider.js';
import { StripeWebhookController } from './stripe-webhook.controller.js';
import { PAYMENT_PROVIDER } from '#app/config/app.config.js';

@Module({
  imports: [ConfigModule, CreditsModule, ShopModule],
  controllers: [
    PaymentsController,
    MockPaymentsController,
    StripeWebhookController,
  ],
  providers: [
    PaymentsService,
    MockPaymentProvider,
    {
      provide: PAYMENT_PROVIDER_TOKEN,
      inject: [ConfigService, MockPaymentProvider],
      useFactory: (
        configService: ConfigService,
        mockProvider: MockPaymentProvider,
      ) => {
        if (PAYMENT_PROVIDER === 'mock') {
          if (configService.get<string>('NODE_ENV') === 'production') {
            throw new InternalServerErrorException(
              'Mock payment provider cannot be used in production',
            );
          }

          return mockProvider;
        }

        if (PAYMENT_PROVIDER === 'stripe') {
          return new StripePaymentProvider();
        }

        throw new InternalServerErrorException(`Unknown payment provider`);
      },
    },
  ],
})
export class PaymentsModule {}
