import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Modal } from "../../components/Modal";
import { Table, type TableColumn } from "../../components/Table";
import { formatarMoeda, type Categoria } from "../../models/Categoria";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { categoriaService } from "../../service/categoriaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface FeedbackState {
  type: AlertType;
  message: string;
}

export function ModeloList() {
  const navigate = useNavigate();
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [modeloParaExcluir, setModeloParaExcluir] = useState<Modelo | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [listaModelos, listaMarcas, listaCategorias, listaVeiculos] = await Promise.all([
        modeloService.listar(),
        marcaService.listar(),
        categoriaService.listar(),
        veiculoService.listar(),
      ]);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
      setCategorias(listaCategorias);
      setVeiculos(listaVeiculos);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar os modelos." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const nomeMarca = (marcaId: string): string =>
    marcas.find((m) => m.id === marcaId)?.nome ?? "—";

  const buscarCategoria = (categoriaId: string): Categoria | undefined =>
    categorias.find((c) => c.id === categoriaId);

  const confirmarExclusao = async () => {
    if (!modeloParaExcluir?.id) return;
    setExcluindo(true);
    try {
      const dependentes = veiculos.filter((v) => v.modeloId === modeloParaExcluir.id);
      if (dependentes.length > 0) {
        setFeedback({
          type: "warning",
          message: `Não é possível excluir o modelo "${modeloParaExcluir.nome}" pois existem ${dependentes.length} veículo(s) vinculado(s) (RN06).`,
        });
        setModeloParaExcluir(null);
        return;
      }

      await modeloService.excluir(modeloParaExcluir.id);
      setModelos((prev) => prev.filter((item) => item.id !== modeloParaExcluir.id));
      setFeedback({
        type: "success",
        message: `Modelo "${modeloParaExcluir.nome}" excluído com sucesso.`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir o modelo." });
    } finally {
      setExcluindo(false);
      setModeloParaExcluir(null);
    }
  };

  const columns: TableColumn<Modelo>[] = [
    {
      header: "Modelo",
      render: (mod) => <span className="fw-medium">{mod.nome}</span>,
    },
    {
      header: "Marca",
      render: (mod) => nomeMarca(mod.marcaId),
    },
    {
      header: "Categoria",
      render: (mod) => buscarCategoria(mod.categoriaId)?.nome ?? "—",
    },
    {
      header: "Ano",
      align: "end",
      render: (mod) => <span className="ag-mono">{mod.ano}</span>,
    },
    {
      header: "Diária",
      align: "end",
      render: (mod) => {
        const cat = buscarCategoria(mod.categoriaId);
        return (
          <span className="ag-mono fw-semibold">
            {cat ? formatarMoeda(cat.valorLocacao) : "—"}
          </span>
        );
      },
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Modelos de Veículos</h1>
          <p className="text-secondary small mb-0">
            Relacionamento entre fabricante, modelo, ano e categoria de tarifa (RF03).
          </p>
        </div>
        <Button
          label="Novo Modelo"
          variant="primary"
          icon="bi-plus-lg"
          onClick={() => navigate("/modelos/novo")}
        />
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <Card title="Modelos Cadastrados" bodyClassName="p-0">
        <Table<Modelo>
          columns={columns}
          data={modelos}
          getRowKey={(mod) => mod.id ?? `${mod.nome}-${mod.ano}`}
          loading={loading}
          emptyMessage="Nenhum modelo cadastrado."
          onEdit={(mod) => navigate(`/modelos/editar/${mod.id}`)}
          onDelete={(mod) => setModeloParaExcluir(mod)}
        />
      </Card>

      <Modal
        show={Boolean(modeloParaExcluir)}
        title="Confirmar Exclusão de Modelo"
        message={
          modeloParaExcluir
            ? `Deseja realmente excluir o modelo "${modeloParaExcluir.nome}"?`
            : ""
        }
        confirmLabel="Excluir Modelo"
        loading={excluindo}
        onClose={() => setModeloParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      />
    </div>
  );
}
