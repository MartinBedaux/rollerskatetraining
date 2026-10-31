import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';
import { IsTranslations } from '#app/common/validators/translations.validator.js';
import { ShopPackageEligibilityType } from '#app/modules/shop/enums/shop-package-eligibility-type.enum.js';

export class UpdateShopPackageDto {
  @IsOptional()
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
  translations?: Record<
    string,
    {
      title: string;
      description?: string | null;
    }
  >;

  @IsOptional()
  @IsInt()
  @Min(1)
  credits?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  priceInCents?: number;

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
