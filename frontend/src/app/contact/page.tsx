import { getTranslations } from 'next-intl/server';

import ContactForm from '../../components/contact/contact-form';

export default async function ContactPage() {
  const t = await getTranslations('ContactPage');

  return (
    <section>
      <h1>{t('title')}</h1>
      <ContactForm />
    </section>
  );
}