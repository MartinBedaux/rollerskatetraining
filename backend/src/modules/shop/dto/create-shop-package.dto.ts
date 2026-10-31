import { IsTranslations } from '#app/common/validators/translations.validator.js';
import {
  IsInt,
  Min,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsDateString,
} from 'class-validator';
import { ShopPackageEligibilityType } from '../enums/shop-package-eligibility-type.enum.js';

export class CreateShopPackageDto {
  @IsTranslations({
    fields: {
      title: {
        type: 'string',
        required: true,
        maxLength: 100,
        nonEmpty: true,
      },
      description: {
        type: 'string',
        required: false,
        nullable: true,
      },
    },
  })
  translations!: Record<string, Record<string, unknown>>;

  @IsInt()
  @Min(1)
  credits!: number;

  @IsInt()
  @Min(0)
  priceInCents!: number;

  @IsOptional()
  @IsEnum(ShopPackageEligibilityType)
  eligibilityType?: ShopPackageEligibilityType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsDateString()
  startsAt?: string | null;

  @IsOptional()
  @IsDateString()
  endsAt?: string | null;
}
