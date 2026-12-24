
'use client';

import { useEffect, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { calculatePasswordStrength } from '../../lib/password/password-strength';

type PasswordInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  showStrength?: boolean;
  showRequirements?: boolean;
  autoComplete?: InputHTMLAttributes<HTMLInputElement>['autoComplete'];
};

type PasswordStrength = Awaited<
  ReturnType<typeof calculatePasswordStrength>
>;

export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  required = false,
  showStrength = true,
  showRequirements = true,
  autoComplete = 'new-password',
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [strengthResult, setStrengthResult] = useState<{
    value: string;
    strength: PasswordStrength;
  } | null>(null);

  const t = useTranslations('PasswordInput');
  
  useEffect(() => {
    if (!showStrength || !value) {
      return;
    }

    let cancelled = false;

    const timeout = setTimeout(async () => {
      try {
        const result = await calculatePasswordStrength(value);

        if (!cancelled) {
          setStrengthResult({
            value,
            strength: result,
          });
        }
      } catch {
        if (!cancelled) {
          setStrengthResult({
            value,
            strength: null,
          });
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [value, showStrength]);

  const score =
  showStrength && value && strengthResult?.value === value
    ? strengthResult.strength?.score ?? null
    : null;

  return (
    <div className="relative bg-gray-300 rounded-lg p-2 my-1">
      <label
        className="block mb-1 text-sm font-medium text-gray-900"
        htmlFor={id}
      >
        {label}
      </label>

      <div className="relative">
        <input
          className="w-full rounded-md border border-none bg-gray-100 p-2 pr-11 text-sm outline-none focus-visible:outline-2 focus-visible:outline-sky-700 focus-visible:outline-offset-1 placeholder:text-gray-500"
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={128}
          required={required}
          autoComplete={autoComplete}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-600 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-sky-700 focus-visible:outline-offset-2"
          aria-label={visible ? t('hidePassword') : t('showPassword')}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showStrength && value && (
        <div className="mt-2" aria-live="polite">
          <div className="flex gap-1" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`h-1.5 flex-1 rounded-full ${
                  score !== null && level <= score
                    ? 'bg-blue-600'
                    : 'bg-gray-400'
                }`}
              />
            ))}
          </div>

          <p className="mt-1 text-xs text-gray-700">
            {score === null
              ? t('checkingStrength')
              : t(`strength.${score}`)}
          </p>
        </div>
      )}

      {showRequirements && (
        <ul className="mt-2 text-xs text-gray-700 space-y-1">
          <li className={value.length >= 15 ? 'text-green-700' : ''}>
            {value.length >= 15 ? '✓' : '•'} {t('minimumLength')}
          </li>
          <li className={value.length <= 128 ? 'text-green-700' : ''}>
            {value.length <= 128 ? '✓' : '•'} {t('maximumLength')}
          </li>
        </ul>
      )}
    </div>
  );
}
