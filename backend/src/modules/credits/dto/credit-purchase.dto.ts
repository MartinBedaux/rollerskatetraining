import { IsNotEmpty } from 'class-validator';

export class CreditPurchaseDto {
  @IsNotEmpty()
  amount!: number;

  @IsNotEmpty()
  amountInCents!: number;

  @IsNotEmpty()
  paymentProviderId!: string;
}
