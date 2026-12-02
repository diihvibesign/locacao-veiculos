import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table, type TableColumn } from "../../components/Table";
import { formatarMoeda } from "../../models/Categoria";
import { formatarData } from "../../models/Locacao";
import type { Manutencao } from "../../models/Manutencao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { manutencaoService } from "../../service/manutencaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface FeedbackState {
  type: AlertType;
  message: string;
}

export function ManutencaoList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtroVeiculoId, setFiltroVeiculoId] = useState<string>(
    searchParams.get("veiculoId") ?? ""
  );

  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [manutencaoParaExcluir, setManutencaoParaExcluir] = useState<Manutencao | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [listaManutencoes, listaVeiculos, listaModelos, listaMarcas] = await Promise.all([
        manutencaoService.listar(),
        veiculoService.listar(),
        modeloService.listar(),
        marcaService.listar(),
      ]);
      setManutencoes(listaManutencoes);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar as manutenções." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const handleFiltroChange = (veiculoId: string) => {
    setFiltroVeiculoId(veiculoId);
    if (veiculoId) {
      setSearchParams({ veiculoId });
    } else {
      setSearchParams({});
    }
  };

  const descreverVeiculo = (veiculoId: string): string => {
    const v = veiculos.find((item) => item.id === veiculoId);
    if (!v) return "—";
    const mod = modelos.find((m) => m.id === v.modeloId);
    const mar = mod ? marcas.find((ma) => ma.id === mod.marcaId) : undefined;
    return `${v.placa} — ${mar?.nome ?? ""} ${mod?.nome ?? ""}`.trim();
  };

  const manutencoesFiltradas = manutencoes
    .filter((m) => (!filtroVeiculoId ? true : m.veiculoId === filtroVeiculoId))
    .sort((a, b) => b.data.localeCompare(a.data));

  const totalGasto = manutencoesFiltradas.reduce((acc, item) => acc + item.valor, 0);

  const confirmarExclusao = async () => {
    if (!manutencaoParaExcluir?.id) return;
    setExcluindo(true);
    try {
      await manutencaoService.excluir(manutencaoParaExcluir.id);
      setManutencoes((prev) => prev.filter((item) => item.id !== manutencaoParaExcluir.id));
      setFeedback({ type: "success", message: "Registro de manutenção excluído com sucesso." });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir o registro de manutenção." });
    } finally {
      setExcluindo(false);
      setManutencaoParaExcluir(null);
    }
  };

  const columns: TableColumn<Manutencao>[] = [
    {
      header: "Data",
      render: (m) => <span className="ag-mono">{formatarData(m.data)}</span>,
    },
    {
      header: "Veículo",
      render: (m) => <span className="fw-medium">{descreverVeiculo(m.veiculoId)}</span>,
    },
    {
      header: "Descrição do Serviço",
      render: (m) => <span>{m.descricao}</span>,
    },
    {
      header: "Situação",
      render: (m) => (
        <span
          className={`ag-status-text ${
            m.emAndamento ? "ag-status-manutencao" : "ag-status-finalizada"
          }`}
        >
          {m.emAndamento ? "Em andamento" : "Concluída"}
        </span>
      ),
    },
    {
      header: "Valor",
      align: "end",
      render: (m) => <span className="ag-mono fw-semibold">{formatarMoeda(m.valor)}</span>,
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Histórico de Manutenções</h1>
          <p className="text-secondary small mb-0">
            Registro de revisões preventivas e corretivas por veículo da frota (RF05).
          </p>
        </div>
        <Button
          label="Nova Manutenção"
          variant="primary"
          icon="bi-plus-lg"
          onClick={() =>
            navigate(
              filtroVeiculoId
                ? `/manutencoes/nova?veiculoId=${filtroVeiculoId}`
                : "/manutencoes/nova"
            )
          }
        />
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <div className="row align-items-end g-3 mb-3">
        <div className="col-12 col-md-5">
          <Select
            label="Filtrar Histórico por Veículo"
            name="filtroVeiculoId"
            value={filtroVeiculoId}
            placeholder="Todos os veículos"
            options={veiculos.map((v) => ({
              value: v.id ?? "",
              label: descreverVeiculo(v.id ?? ""),
            }))}
            onChange={handleFiltroChange}
            className="mb-0"
          />
        </div>
        <div className="col-12 col-md-7 text-md-end">
          <div className="small text-secondary">
            Total acumulado no filtro:{" "}
            <span className="ag-mono fw-semibold text-dark">{formatarMoeda(totalGasto)}</span>
          </div>
        </div>
      </div>

      <Card
        title="Registros de Manutenção"
        subtitle={`${manutencoesFiltradas.length} registro(s) encontrado(s)`}
        bodyClassName="p-0"
      >
        <Table<Manutencao>
          columns={columns}
          data={manutencoesFiltradas}
          getRowKey={(m) => m.id ?? `${m.veiculoId}-${m.data}`}
          loading={loading}
          emptyMessage="Nenhuma manutenção registrada para o filtro atual."
          onEdit={(m) => navigate(`/manutencoes/editar/${m.id}`)}
          onDelete={(m) => setManutencaoParaExcluir(m)}
        />
      </Card>

      <Modal
        show={Boolean(manutencaoParaExcluir)}
        title="Confirmar Exclusão de Manutenção"
        message="Deseja realmente excluir este registro de manutenção?"
        confirmLabel="Excluir Registro"
        loading={excluindo}
        onClose={() => setManutencaoParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      />
    </div>
  );
}
