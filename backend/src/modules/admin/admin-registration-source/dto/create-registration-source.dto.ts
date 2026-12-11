import { IsTranslations } from '#app/common/validators/translations.validator.js';
import type { Locale } from '#app/common/types/locale.types.js';

export class CreateRegistrationSourceDto {
  @IsTranslations({
    fields: {
      name: {
        type: 'string',
        required: true,
        nonEmpty: true,
      },
    },
  })
  translations!: Partial<
    Record<
      Locale,
      {
        name: string;
      }
    >
  >;
}
