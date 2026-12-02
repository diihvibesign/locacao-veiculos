import { useEffect, type ReactNode } from "react";
import { Button, type ButtonVariant } from "./Button";

export interface ModalProps {
  show: boolean;
  title: string;
  message?: string;
  children?: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  confirmVariant?: ButtonVariant;
  cancelLabel?: string;
  loading?: boolean;
}

export function Modal({
  show,
  title,
  message,
  children,
  onClose,
  onConfirm,
  confirmLabel = "Confirmar",
  confirmVariant = "danger",
  cancelLabel = "Cancelar",
  loading = false,
}: ModalProps) {
  useEffect(() => {
    if (!show) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [show, loading, onClose]);

  if (!show) return null;

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-confirm-title"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg">
            <div className="modal-header border-bottom">
              <h5 id="modal-confirm-title" className="modal-title fw-semibold fs-6">
                {title}
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Fechar"
                disabled={loading}
                onClick={onClose}
              />
            </div>
            <div className="modal-body py-3">
              {message ? <p className="mb-0 text-secondary">{message}</p> : null}
              {children}
            </div>
            <div className="modal-footer border-top bg-light">
              <Button
                label={cancelLabel}
                variant="outline-secondary"
                size="sm"
                disabled={loading}
                onClick={onClose}
              />
              <Button
                label={loading ? "Processando..." : confirmLabel}
                variant={confirmVariant}
                size="sm"
                disabled={loading}
                onClick={onConfirm}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" onClick={loading ? undefined : onClose} />
    </>
  );
}
