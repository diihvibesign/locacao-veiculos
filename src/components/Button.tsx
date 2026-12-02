export type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "outline-primary"
  | "outline-secondary"
  | "outline-danger"
  | "outline-success";

export interface ButtonProps {
  label: string;
  variant?: ButtonVariant;
  type?: "button" | "submit" | "reset";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  icon?: string;
  className?: string;
  onClick?: () => void;
}

export function Button({
  label,
  variant = "primary",
  type = "button",
  size = "md",
  disabled = false,
  icon,
  className = "",
  onClick,
}: ButtonProps) {
  const sizeClass = size === "md" ? "" : `btn-${size}`;

  return (
    <button
      type={type}
      className={`btn btn-${variant} ${sizeClass} ${className}`.trim()}
      disabled={disabled}
      onClick={onClick}
    >
      {icon ? <i className={`bi ${icon} me-1`} aria-hidden="true" /> : null}
      {label}
    </button>
  );
}
