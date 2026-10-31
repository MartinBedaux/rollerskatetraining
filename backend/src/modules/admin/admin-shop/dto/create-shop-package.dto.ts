import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  Min,
  IsDateString,
} from 'class-validator';
import { ShopPackageEligibilityType } from '#app/modules/shop/enums/shop-package-eligibility-type.enum.js';
import { IsTranslations } from '#app/common/validators/translations.validator.js';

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
  translations!: Record<
    string,
    {
      title: string;
      description?: string | null;
    }
  >;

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
