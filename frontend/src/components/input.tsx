import type { InputHTMLAttributes } from 'react';

type InputProps = {
  id: string;
  label: string;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  value: string | number;
  onChange: (value: string) => void;
  required?: boolean;
  step?: number;
  maxLength?: number;
  autoComplete?: InputHTMLAttributes<HTMLInputElement>['autoComplete'];
}

export default function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  step,
  maxLength,
  autoComplete,
}: InputProps) {
  return (
    <div className="relative bg-gray-300 rounded-lg p-2 my-1">
      <label 
        className="block mb-1 text-sm font-medium text-gray-900"
        htmlFor={id}>
          {label}
      </label>
      <input
        className="w-full rounded-md border border-none bg-gray-100 p-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-sky-700 focus-visible:outline-offset-1 placeholder:text-gray-500"
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        step={step}
        maxLength={maxLength}
        autoComplete={autoComplete}
      />
    </div>
  );
}