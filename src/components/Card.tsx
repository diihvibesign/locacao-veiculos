import type { ReactNode } from "react";

export interface CardProps {
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Card({
  title,
  subtitle,
  headerAction,
  children,
  className = "",
  bodyClassName = "p-4",
}: CardProps) {
  return (
    <section className={`ag-card ${className}`.trim()}>
      <div className="ag-card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h2 className="h6 fw-semibold mb-0 text-dark">{title}</h2>
          {subtitle ? <p className="small text-secondary mb-0 mt-1">{subtitle}</p> : null}
        </div>
        {headerAction ? <div>{headerAction}</div> : null}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
