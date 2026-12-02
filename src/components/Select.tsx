import type { ChangeEvent } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  label: string;
  name: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function Select({
  label,
  name,
  value,
  options,
  onChange,
  placeholder = "Selecione uma opção...",
  error,
  disabled = false,
  required = false,
  className = "mb-3",
}: SelectProps) {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value);
  };

  return (
    <div className={className}>
      <label htmlFor={name} className="form-label fw-medium small text-secondary mb-1">
        {label}
        {required ? <span className="text-danger ms-1">*</span> : null}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        required={required}
        className={`form-select ${error ? "is-invalid" : ""}`.trim()}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <div className="invalid-feedback d-block">{error}</div> : null}
    </div>
  );
}
