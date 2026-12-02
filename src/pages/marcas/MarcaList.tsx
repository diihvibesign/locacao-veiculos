import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Modal } from "../../components/Modal";
import { Table, type TableColumn } from "../../components/Table";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";

interface FeedbackState {
  type: AlertType;
  message: string;
}

export function MarcaList() {
  const navigate = useNavigate();
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [marcaParaExcluir, setMarcaParaExcluir] = useState<Marca | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [listaMarcas, listaModelos] = await Promise.all([
        marcaService.listar(),
        modeloService.listar(),
      ]);
      setMarcas(listaMarcas);
      setModelos(listaModelos);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar a lista de marcas." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const contarModelos = (marcaId?: string): number => {
    if (!marcaId) return 0;
    return modelos.filter((m) => m.marcaId === marcaId).length;
  };

  const confirmarExclusao = async () => {
    if (!marcaParaExcluir?.id) return;
    setExcluindo(true);
    try {
      const dependentes = modelos.filter((m) => m.marcaId === marcaParaExcluir.id);
      if (dependentes.length > 0) {
        setFeedback({
          type: "warning",
          message: `Não é possível excluir a marca "${marcaParaExcluir.nome}" pois existem ${dependentes.length} modelo(s) vinculado(s) (RN06).`,
        });
        setMarcaParaExcluir(null);
        return;
      }

      await marcaService.excluir(marcaParaExcluir.id);
      setMarcas((prev) => prev.filter((item) => item.id !== marcaParaExcluir.id));
      setFeedback({
        type: "success",
        message: `Marca "${marcaParaExcluir.nome}" excluída com sucesso.`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir a marca selecionada." });
    } finally {
      setExcluindo(false);
      setMarcaParaExcluir(null);
    }
  };

  const columns: TableColumn<Marca>[] = [
    {
      header: "Código",
      render: (marca) => <span className="ag-mono text-secondary">#{marca.id}</span>,
    },
    {
      header: "Nome da Marca",
      render: (marca) => <span className="fw-medium">{marca.nome}</span>,
    },
    {
      header: "Modelos Vinculados",
      align: "end",
      render: (marca) => (
        <span className="ag-tabular text-secondary">{contarModelos(marca.id)}</span>
      ),
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Marcas de Veículos</h1>
          <p className="text-secondary small mb-0">
            Cadastro de fabricantes vinculados aos modelos da frota (RF01).
          </p>
        </div>
        <Button
          label="Nova Marca"
          variant="primary"
          icon="bi-plus-lg"
          onClick={() => navigate("/marcas/nova")}
        />
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <Card title="Marcas Cadastradas" bodyClassName="p-0">
        <Table<Marca>
          columns={columns}
          data={marcas}
          getRowKey={(marca) => marca.id ?? marca.nome}
          loading={loading}
          emptyMessage="Nenhuma marca cadastrada até o momento."
          onEdit={(marca) => navigate(`/marcas/editar/${marca.id}`)}
          onDelete={(marca) => setMarcaParaExcluir(marca)}
        />
      </Card>

      <Modal
        show={Boolean(marcaParaExcluir)}
        title="Confirmar Exclusão de Marca"
        message={
          marcaParaExcluir
            ? `Deseja realmente excluir a marca "${marcaParaExcluir.nome}"? Esta ação não poderá ser desfeita.`
            : ""
        }
        confirmLabel="Excluir Marca"
        loading={excluindo}
        onClose={() => setMarcaParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      />
    </div>
  );
}
