import type { ReactNode } from "react";
import { Button } from "./Button";

export interface TableColumn<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => ReactNode;
  align?: "start" | "center" | "end";
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  getRowKey: (item: T) => string;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  extraActions?: (item: T) => ReactNode;
  emptyMessage?: string;
  loading?: boolean;
}

export function Table<T>({
  columns,
  data,
  getRowKey,
  onEdit,
  onDelete,
  extraActions,
  emptyMessage = "Nenhum registro encontrado.",
  loading = false,
}: TableProps<T>) {
  const temAcoes = Boolean(onEdit || onDelete || extraActions);

  if (loading) {
    return (
      <div className="p-4 text-center text-secondary">
        <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
        Carregando registros...
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table ag-table align-middle mb-0">
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th
                key={`${col.header}-${index}`}
                className={col.align ? `text-${col.align}` : "text-start"}
              >
                {col.header}
              </th>
            ))}
            {temAcoes ? <th className="text-end">Ações</th> : null}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (temAcoes ? 1 : 0)}
                className="text-center py-4 text-secondary"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={getRowKey(item)}>
                {columns.map((col, index) => {
                  const content = col.render
                    ? col.render(item)
                    : col.accessor !== undefined
                      ? String(item[col.accessor] ?? "—")
                      : "—";
                  return (
                    <td
                      key={`${getRowKey(item)}-${index}`}
                      className={col.align ? `text-${col.align}` : "text-start"}
                    >
                      {content}
                    </td>
                  );
                })}
                {temAcoes ? (
                  <td className="text-end">
                    <div className="d-inline-flex gap-2 justify-content-end flex-nowrap">
                      {extraActions ? extraActions(item) : null}
                      {onEdit ? (
                        <Button
                          label="Editar"
                          variant="outline-secondary"
                          size="sm"
                          icon="bi-pencil"
                          onClick={() => onEdit(item)}
                        />
                      ) : null}
                      {onDelete ? (
                        <Button
                          label="Excluir"
                          variant="outline-danger"
                          size="sm"
                          icon="bi-trash"
                          onClick={() => onDelete(item)}
                        />
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
