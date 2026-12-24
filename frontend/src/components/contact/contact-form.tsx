'use client';

import { useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useUnsavedChanges } from '../feedback/use-unsaved-changes';
import Input from '../input';
import Textarea from '../textarea';
import Button from '../button';
import { useFeedback } from '../feedback/use-feedback';
import { sendContactMessage } from '../../lib/api/client/contact';

export default function ContactForm() {
  const t = useTranslations('ContactPage.form');
  const { runWithLoading, showToast, showDialog } = useFeedback();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const hasChanges = Boolean(
    name.trim() ||
    email.trim() ||
    subject.trim() ||
    message.trim(),
  );

  useUnsavedChanges(hasChanges);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    
    setLoading(true);

    try {
      const response = await runWithLoading(() =>
        sendContactMessage({
          name,
          email,
          subject,
          message,
        }),
      );

      if (!response.success) {
        showDialog({
          type: 'error',
          title: t('errorTitle'),
          message: t('error'),
        });
        return;
      }

      showToast({
        type: 'success',
        message: t('success'),
      });

      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      showDialog({
        type: 'error',
        title: t('errorTitle'),
        message: t('error'),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="contact-name"
        label={t('name')}
        value={name}
        onChange={setName}
        required
        maxLength={100}
        autoComplete="name"
      />

      <Input
        id="contact-email"
        label={t('email')}
        type="email"
        value={email}
        onChange={setEmail}
        required
        maxLength={254}
        autoComplete="email"
      />

      <Input
        id="contact-subject"
        label={t('subject')}
        value={subject}
        onChange={setSubject}
        required
        maxLength={150}
      />

      <Textarea
        id="contact-message"
        label={t('message')}
        value={message}
        onChange={setMessage}
        required
        maxLength={5000}
        rows={6}
      />

      <Button
        label={t('send')}
        type="submit"
        loading={loading}
      />
    </form>
  );
}
