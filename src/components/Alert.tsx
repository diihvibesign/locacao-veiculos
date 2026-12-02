export type AlertType = "success" | "danger" | "warning" | "info";

export interface AlertProps {
  type: AlertType;
  message: string;
  onClose?: () => void;
  className?: string;
}

const ICONS: Record<AlertType, string> = {
  success: "bi-check-circle-fill",
  danger: "bi-exclamation-octagon-fill",
  warning: "bi-exclamation-triangle-fill",
  info: "bi-info-circle-fill",
};

export function Alert({ type, message, onClose, className = "mb-3" }: AlertProps) {
  if (!message) return null;

  return (
    <div
      className={`alert alert-${type} d-flex align-items-center justify-content-between gap-2 ${className}`.trim()}
      role="alert"
    >
      <div className="d-flex align-items-center gap-2">
        <i className={`bi ${ICONS[type]}`} aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onClose ? (
        <button
          type="button"
          className="btn-close"
          aria-label="Fechar alerta"
          onClick={onClose}
        />
      ) : null}
    </div>
  );
}
