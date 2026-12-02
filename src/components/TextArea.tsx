import type { ChangeEvent } from "react";

export interface TextAreaProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function TextArea({
  label,
  name,
  value,
  onChange,
  rows = 3,
  placeholder,
  error,
  disabled = false,
  required = false,
  className = "mb-3",
}: TextAreaProps) {
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(event.target.value);
  };

  return (
    <div className={className}>
      <label htmlFor={name} className="form-label fw-medium small text-secondary mb-1">
        {label}
        {required ? <span className="text-danger ms-1">*</span> : null}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={`form-control ${error ? "is-invalid" : ""}`.trim()}
      />
      {error ? <div className="invalid-feedback d-block">{error}</div> : null}
    </div>
  );
}
