import { IsOptional } from 'class-validator';
import type { Locale } from '#app/common/types/locale.types.js';
import { IsTranslations } from '#app/common/validators/translations.validator.js';

export class UpdateRegistrationSourceDto {
  @IsOptional()
  @IsTranslations({
    fields: {
      name: {
        type: 'string',
        required: true,
        nonEmpty: true,
      },
    },
  })
  translations?: Partial<
    Record<
      Locale,
      {
        name: string;
      }
    >
  >;
}
