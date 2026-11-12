import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '#app/config/i18n.config.js';

type TranslationFieldRule = {
  type: 'string';
  required: boolean;
  maxLength?: number;
  nullable?: boolean;
  nonEmpty?: boolean;
};

export interface IsTranslationsOptions {
  fields: Record<string, TranslationFieldRule>;
  requireAllLocales?: boolean;
}

@ValidatorConstraint({
  name: 'isTranslations',
  async: false,
})
export class TranslationsConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    const options = args.constraints[0] as IsTranslationsOptions;

    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    const translations = value as Record<string, unknown>;
    const entries = Object.entries(translations);
    const supportedLocales = new Set<string>(SUPPORTED_LOCALES);

    if (!Object.hasOwn(translations, DEFAULT_LOCALE)) {
      return false;
    }

    if (entries.length === 0) {
      return false;
    }

    for (const [locale, translation] of entries) {
      if (!supportedLocales.has(locale)) {
        return false;
      }

      if (
        typeof translation !== 'object' ||
        translation === null ||
        Array.isArray(translation)
      ) {
        return false;
      }

      const fields = translation as Record<string, unknown>;

      for (const [fieldName, rule] of Object.entries(options.fields)) {
        const fieldValue = fields[fieldName];

        if (fieldValue === undefined || fieldValue === null) {
          if (rule.required && !(fieldValue === null && rule.nullable)) {
            return false;
          }

          continue;
        }

        if (rule.type === 'string') {
          if (typeof fieldValue !== 'string') {
            return false;
          }

          if (rule.nonEmpty && fieldValue.trim().length === 0) {
            return false;
          }

          if (
            rule.maxLength !== undefined &&
            fieldValue.length > rule.maxLength
          ) {
            return false;
          }
        }
      }
    }

    if (
      options.requireAllLocales === true &&
      !SUPPORTED_LOCALES.every((locale) => Object.hasOwn(translations, locale))
    ) {
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments): string {
    return (
      `${args.property} must contain valid translations ` +
      `for supported locales, including "${DEFAULT_LOCALE}".`
    );
  }
}

export function IsTranslations(
  options: IsTranslationsOptions,
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return (target, propertyName) => {
    registerDecorator({
      name: 'isTranslations',
      target: target.constructor,
      propertyName: propertyName.toString(),
      constraints: [options],
      options: validationOptions,
      validator: TranslationsConstraint,
    });
  };
}
