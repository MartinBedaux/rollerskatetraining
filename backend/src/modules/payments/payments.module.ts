import { InternalServerErrorException, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { CreditsModule } from '../credits/credits.module.js';
import { ShopModule } from '../shop/shop.module.js';
import { MolliePaymentProvider } from './providers/mollie//mollie-payment.provider.js';
import { MockPaymentProvider } from './providers/mock/mock-payment.provider.js';
import { MockPaymentsController } from './mock-payments.controller.js';
import { PAYMENT_PROVIDER } from './constants/payment-provider.token.js';
import { StripePaymentProvider } from './providers/stripe/stripe-payment.provider.js';
import { StripeWebhookController } from './stripe-webhook.controller.js';

@Module({
  imports: [ConfigModule, CreditsModule, ShopModule],
  controllers: [
    PaymentsController,
    MockPaymentsController,
    StripeWebhookController,
  ],
  providers: [
    PaymentsService,
    MolliePaymentProvider,
    MockPaymentProvider,
    {
      provide: PAYMENT_PROVIDER,
      inject: [ConfigService, MolliePaymentProvider, MockPaymentProvider],
      useFactory: (
        configService: ConfigService,
        mollieProvider: MolliePaymentProvider,
        mockProvider: MockPaymentProvider,
      ) => {
        const provider = configService.get<string>('PAYMENT_PROVIDER');

        if (provider === 'mock') {
          // if (configService.get<string>('NODE_ENV') === 'production') {
          //   throw new InternalServerErrorException(
          //     'Mock payment provider cannot be used in production',
          //   );
          // }

          return mockProvider;
        }

        if (provider === 'mollie') {
          return mollieProvider;
        }

        if (provider === 'stripe') {
          return new StripePaymentProvider();
        }

        throw new InternalServerErrorException(
          `Unknown payment provider: ${provider}`,
        );
      },
    },
  ],
})
export class PaymentsModule {}
