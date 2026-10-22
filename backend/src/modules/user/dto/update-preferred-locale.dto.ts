import { IsIn } from 'class-validator';
import { SUPPORTED_LOCALES } from '#app/types/locale.types.js';

export class UpdatePreferredLocaleDto {
  @IsIn([...SUPPORTED_LOCALES])
  locale!: (typeof SUPPORTED_LOCALES)[number];
}
