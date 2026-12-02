import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Modal } from "../../components/Modal";
import { Table, type TableColumn } from "../../components/Table";
import { formatarMoeda, type Categoria } from "../../models/Categoria";
import type { Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { modeloService } from "../../service/modeloService";

interface FeedbackState {
  type: AlertType;
  message: string;
}

export function CategoriaList() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [categoriaParaExcluir, setCategoriaParaExcluir] = useState<Categoria | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [listaCategorias, listaModelos] = await Promise.all([
        categoriaService.listar(),
        modeloService.listar(),
      ]);
      setCategorias(listaCategorias);
      setModelos(listaModelos);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar as categorias." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const confirmarExclusao = async () => {
    if (!categoriaParaExcluir?.id) return;
    setExcluindo(true);
    try {
      const dependentes = modelos.filter((m) => m.categoriaId === categoriaParaExcluir.id);
      if (dependentes.length > 0) {
        setFeedback({
          type: "warning",
          message: `Não é possível excluir a categoria "${categoriaParaExcluir.nome}" pois existem ${dependentes.length} modelo(s) vinculado(s) (RN06).`,
        });
        setCategoriaParaExcluir(null);
        return;
      }

      await categoriaService.excluir(categoriaParaExcluir.id);
      setCategorias((prev) => prev.filter((item) => item.id !== categoriaParaExcluir.id));
      setFeedback({
        type: "success",
        message: `Categoria "${categoriaParaExcluir.nome}" excluída com sucesso.`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir a categoria." });
    } finally {
      setExcluindo(false);
      setCategoriaParaExcluir(null);
    }
  };

  const columns: TableColumn<Categoria>[] = [
    {
      header: "Código",
      render: (cat) => <span className="ag-mono text-secondary">#{cat.id}</span>,
    },
    {
      header: "Categoria",
      render: (cat) => <span className="fw-medium">{cat.nome}</span>,
    },
    {
      header: "Valor da Diária",
      align: "end",
      render: (cat) => <span className="ag-mono fw-semibold">{formatarMoeda(cat.valorLocacao)}</span>,
    },
    {
      header: "Modelos Vinculados",
      align: "end",
      render: (cat) => (
        <span className="ag-tabular text-secondary">
          {modelos.filter((m) => m.categoriaId === cat.id).length}
        </span>
      ),
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Categorias e Diárias</h1>
          <p className="text-secondary small mb-0">
            Definição das faixas de classificação e do valor da diária aplicada às locações (RF02).
          </p>
        </div>
        <Button
          label="Nova Categoria"
          variant="primary"
          icon="bi-plus-lg"
          onClick={() => navigate("/categorias/nova")}
        />
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <Card title="Categorias Cadastradas" bodyClassName="p-0">
        <Table<Categoria>
          columns={columns}
          data={categorias}
          getRowKey={(cat) => cat.id ?? cat.nome}
          loading={loading}
          emptyMessage="Nenhuma categoria cadastrada."
          onEdit={(cat) => navigate(`/categorias/editar/${cat.id}`)}
          onDelete={(cat) => setCategoriaParaExcluir(cat)}
        />
      </Card>

      <Modal
        show={Boolean(categoriaParaExcluir)}
        title="Confirmar Exclusão de Categoria"
        message={
          categoriaParaExcluir
            ? `Deseja realmente excluir a categoria "${categoriaParaExcluir.nome}"?`
            : ""
        }
        confirmLabel="Excluir Categoria"
        loading={excluindo}
        onClose={() => setCategoriaParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      />
    </div>
  );
}
