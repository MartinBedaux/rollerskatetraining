import type { Locale } from '@i18n/i18n.config';

export type AdminRegistrationSourceTranslation = {
  id: number;
  registrationSourceId: number;
  locale: Locale;
  name: string;
};

export type AdminRegistrationSource = {
  id: number;
  isActive: boolean;
  isOther: boolean;
  sortOrder: number;
  translations: AdminRegistrationSourceTranslation[];
};

export type AdminRegistrationSourceInput = {
  translations: Partial<
    Record<Locale, { name: string }>
  >;
};

export type ReorderAdminRegistrationSourcesInput = {
  ids: number[];
};