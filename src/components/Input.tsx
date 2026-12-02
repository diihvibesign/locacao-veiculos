import type { ChangeEvent } from "react";

export type InputType = "text" | "number" | "email" | "date" | "datetime-local" | "tel";

export interface InputProps {
  label: string;
  name: string;
  type?: InputType;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  helperText?: string;
  className?: string;
}

export function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  required = false,
  min,
  max,
  step,
  helperText,
  className = "mb-3",
}: InputProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <div className={className}>
      <label htmlFor={name} className="form-label fw-medium small text-secondary mb-1">
        {label}
        {required ? <span className="text-danger ms-1">*</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        min={min}
        max={max}
        step={step}
        className={`form-control ${error ? "is-invalid" : ""}`.trim()}
      />
      {error ? <div className="invalid-feedback d-block">{error}</div> : null}
      {!error && helperText ? <div className="form-text">{helperText}</div> : null}
    </div>
  );
}
