type TextareaProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  maxLength?: number;
  rows?: number;
};

export default function Textarea({
  id,
  label,
  value,
  onChange,
  required = false,
  maxLength,
  rows = 6,
}: TextareaProps) {
  return (
    <div className="relative bg-gray-300 rounded-lg p-2 my-1">
      <label
        className="block mb-1 text-sm font-medium text-gray-900"
        htmlFor={id}
      >
        {label}
      </label>

      <textarea
        className="w-full rounded-md border border-none bg-gray-100 p-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-sky-700 focus-visible:outline-offset-1 placeholder:text-gray-500 resize-y"
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        maxLength={maxLength}
        rows={rows}
      />
    </div>
  );
}
