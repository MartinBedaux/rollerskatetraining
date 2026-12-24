type FieldsetOption<T extends string = string> = {
  label: string;
  value: T;
};

type RadioFieldsetProps<T extends string> = {
  id: string;
  label: string;
  type: 'radio';
  options: FieldsetOption<T>[];
  value: T; 
  onChange: (value: T) => void;
  required?: boolean;
};

type CheckboxFieldsetProps<T extends string> = {
  id: string;
  label: string;
  type: 'checkbox';
  options: FieldsetOption<T>[];
  value: T[]; 
  onChange: (value: T[]) => void;
  required?: boolean;
}

type FieldsetProps<T extends string> =
  | RadioFieldsetProps<T>
  | CheckboxFieldsetProps<T>;

export default function Fieldset<T extends string>(fieldsetProps: FieldsetProps<T>) {
  const { id, label, options, required = false } = fieldsetProps;
  return (
    <fieldset
      aria-labelledby={`${id}-label`}
      className="rounded-lg bg-gray-300 p-2 my-1"
    >
      <label
        id={`${id}-label`}
        className="block mb-1 text-sm font-medium text-gray-900"
      >
        {label}
      </label>

      <div className="space-y-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2 rounded-md bg-gray-100 p-2 text-sm text-gray-900"
          >
            <input
              id={`${id}-${option.value}`}
              name={id}
              type={fieldsetProps.type}
              value={option.value}
              checked={
                fieldsetProps.type === 'radio'
                  ? fieldsetProps.value === option.value
                  : fieldsetProps.value.includes(option.value)
              }
              onChange={(event) => {
                if (fieldsetProps.type === 'radio') {
                  fieldsetProps.onChange(option.value);
                } else {
                  const newValue = event.target.checked
                    ? [...fieldsetProps.value, option.value]
                    : fieldsetProps.value.filter(
                        (value) => value !== option.value,
                      );

                  fieldsetProps.onChange(newValue);
                }
              }}
              required={
                fieldsetProps.type === 'radio' ? required : undefined
              }
            />

            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
