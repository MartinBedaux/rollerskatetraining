'use client'

import { useTranslations } from "next-intl";

type SelectOption = {
  label: string;
  value: string;
};

type SelectProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  required?: boolean;
};

export default function Select({
  id,
  label,
  value,
  onChange,
  options,
  required = false,
}: SelectProps) {
  const t = useTranslations('Common.Form');

  return (
    <div className="relative my-1 rounded-lg bg-gray-300 p-2">
      <label
        htmlFor={id}
        className="mb-1 block text-sm font-medium text-gray-900"
      >
        {label}
      </label>

      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="w-full rounded-md border border-none bg-gray-100 p-2 text-sm text-gray-900 outline-none focus-visible:outline-2 focus-visible:outline-sky-700 focus-visible:outline-offset-1"
      >
        <option value="">{t('selectAnOption')}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}