'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, LogOut, Mail } from 'lucide-react';
import { logout } from '../../lib/api/client/users';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../feedback/use-feedback';

interface ProfileActionsProps {
  editLabel: string;
  editPasswordLabel: string;
  logoutLabel: string;
  contactLabel: string;
}

export default function ProfileActions({
  editLabel,
  editPasswordLabel,
  logoutLabel,
  contactLabel,
}: ProfileActionsProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const t = useTranslations('ProfilePage');
  const { showToast, runWithLoading } = useFeedback();

  async function handleLogout() {
    setLoading(true);

    try {
      await runWithLoading(() => logout());
      router.push('/');
    } catch {
      showToast({ type: 'error', message: t('logoutFailed') });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Link
        href="/profile/edit"
        className="flex items-center gap-2 rounded-md border px-4 py-2"
      >
        <Pencil size={20} />
        {editLabel}
      </Link>

      <Link
        href="/profile/edit-password"
        className="flex items-center gap-2 rounded-md border px-4 py-2"
      >
        <Pencil size={20} />
        {editPasswordLabel}
      </Link>

      <Link
        href="/contact"
        className="flex items-center gap-2 rounded-md border px-4 py-2"
      >
        <Mail size={20} />
        {contactLabel}
      </Link>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        aria-busy={loading}
        className="flex items-center gap-2 rounded-md border px-4 py-2 disabled:opacity-50 cursor-pointer"
      >
        <LogOut size={20} />
        {logoutLabel}
      </button>
    </div>
  );
}