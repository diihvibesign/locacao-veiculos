import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table, type TableColumn } from "../../components/Table";
import { formatarMoeda, type Categoria } from "../../models/Categoria";
import type { Locacao } from "../../models/Locacao";
import type { Manutencao } from "../../models/Manutencao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import {
  formatarKm,
  labelStatusVeiculo,
  type StatusVeiculo,
  type Veiculo,
} from "../../models/Veiculo";
import { categoriaService } from "../../service/categoriaService";
import { locacaoService } from "../../service/locacaoService";
import { manutencaoService } from "../../service/manutencaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface FeedbackState {
  type: AlertType;
  message: string;
}

export function VeiculoList() {
  const navigate = useNavigate();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [veiculoParaExcluir, setVeiculoParaExcluir] = useState<Veiculo | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [
        listaVeiculos,
        listaModelos,
        listaMarcas,
        listaCategorias,
        listaLocacoes,
        listaManutencoes,
      ] = await Promise.all([
        veiculoService.listar(),
        modeloService.listar(),
        marcaService.listar(),
        categoriaService.listar(),
        locacaoService.listar(),
        manutencaoService.listar(),
      ]);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
      setCategorias(listaCategorias);
      setLocacoes(listaLocacoes);
      setManutencoes(listaManutencoes);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar os veículos." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const obterStatusVeiculo = (veiculoId?: string): StatusVeiculo => {
    if (!veiculoId) return "DISPONIVEL";
    const locado = locacoes.some((l) => l.veiculoId === veiculoId && l.status === "ABERTA");
    if (locado) return "LOCADO";
    const emManutencao = manutencoes.some(
      (m) => m.veiculoId === veiculoId && Boolean(m.emAndamento)
    );
    if (emManutencao) return "EM_MANUTENCAO";
    return "DISPONIVEL";
  };

  const classeStatus = (status: StatusVeiculo): string => {
    switch (status) {
      case "DISPONIVEL":
        return "ag-status-disponivel";
      case "LOCADO":
        return "ag-status-locado";
      case "EM_MANUTENCAO":
        return "ag-status-manutencao";
    }
  };

  const descreverModelo = (modeloId: string): { titulo: string; subtitulo: string; diaria: string } => {
    const modelo = modelos.find((m) => m.id === modeloId);
    if (!modelo) return { titulo: "—", subtitulo: "", diaria: "—" };
    const marca = marcas.find((ma) => ma.id === modelo.marcaId);
    const categoria = categorias.find((c) => c.id === modelo.categoriaId);
    return {
      titulo: `${marca?.nome ?? ""} ${modelo.nome}`.trim(),
      subtitulo: categoria ? categoria.nome : "Sem categoria",
      diaria: categoria ? formatarMoeda(categoria.valorLocacao) : "—",
    };
  };

  const veiculosFiltrados = veiculos.filter((v) => {
    if (!filtroStatus) return true;
    return obterStatusVeiculo(v.id) === filtroStatus;
  });

  const confirmarExclusao = async () => {
    if (!veiculoParaExcluir?.id) return;
    setExcluindo(true);
    try {
      const locacoesVinculadas = locacoes.filter((l) => l.veiculoId === veiculoParaExcluir.id);
      const manutencoesVinculadas = manutencoes.filter(
        (m) => m.veiculoId === veiculoParaExcluir.id
      );

      if (locacoesVinculadas.length > 0 || manutencoesVinculadas.length > 0) {
        setFeedback({
          type: "warning",
          message: `Não é possível excluir o veículo placa ${veiculoParaExcluir.placa} pois possui ${locacoesVinculadas.length} locação(ões) e ${manutencoesVinculadas.length} manutenção(ões) vinculada(s) (RN06).`,
        });
        setVeiculoParaExcluir(null);
        return;
      }

      await veiculoService.excluir(veiculoParaExcluir.id);
      setVeiculos((prev) => prev.filter((item) => item.id !== veiculoParaExcluir.id));
      setFeedback({
        type: "success",
        message: `Veículo placa ${veiculoParaExcluir.placa} excluído com sucesso.`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir o veículo." });
    } finally {
      setExcluindo(false);
      setVeiculoParaExcluir(null);
    }
  };

  const columns: TableColumn<Veiculo>[] = [
    {
      header: "Placa",
      render: (v) => (
        <div>
          <div className="ag-mono fw-semibold text-dark">{v.placa}</div>
          <div className="ag-mono small text-secondary">{v.chassi}</div>
        </div>
      ),
    },
    {
      header: "Veículo",
      render: (v) => {
        const info = descreverModelo(v.modeloId);
        return (
          <div>
            <div className="fw-medium">{info.titulo}</div>
            <div className="small text-secondary">
              {info.subtitulo} · {v.cor} · {v.anoFabricacao}
            </div>
          </div>
        );
      },
    },
    {
      header: "Diária",
      align: "end",
      render: (v) => <span className="ag-mono">{descreverModelo(v.modeloId).diaria}</span>,
    },
    {
      header: "Quilometragem",
      align: "end",
      render: (v) => <span className="ag-mono">{formatarKm(v.kmRodado)}</span>,
    },
    {
      header: "Situação",
      render: (v) => {
        const status = obterStatusVeiculo(v.id);
        return (
          <span className={`ag-status-text ${classeStatus(status)}`}>
            {labelStatusVeiculo(status)}
          </span>
        );
      },
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Veículos da Frota</h1>
          <p className="text-secondary small mb-0">
            Controle completo de placas, chassis, quilometragem e disponibilidade operacional (RF04, RF16).
          </p>
        </div>
        <Button
          label="Novo Veículo"
          variant="primary"
          icon="bi-plus-lg"
          onClick={() => navigate("/veiculos/novo")}
        />
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <div className="row mb-3">
        <div className="col-12 col-md-4">
          <Select
            label="Filtrar por Situação"
            name="filtroStatus"
            value={filtroStatus}
            placeholder="Todas as situações"
            options={[
              { value: "DISPONIVEL", label: "Disponível" },
              { value: "LOCADO", label: "Locado" },
              { value: "EM_MANUTENCAO", label: "Em manutenção" },
            ]}
            onChange={setFiltroStatus}
            className="mb-0"
          />
        </div>
      </div>

      <Card
        title="Frota Cadastrada"
        subtitle={`${veiculosFiltrados.length} veículo(s) exibido(s)`}
        bodyClassName="p-0"
      >
        <Table<Veiculo>
          columns={columns}
          data={veiculosFiltrados}
          getRowKey={(v) => v.id ?? v.placa}
          loading={loading}
          emptyMessage="Nenhum veículo encontrado para o filtro selecionado."
          onEdit={(v) => navigate(`/veiculos/editar/${v.id}`)}
          onDelete={(v) => setVeiculoParaExcluir(v)}
          extraActions={(v) => (
            <Button
              label="Manutenções"
              variant="outline-primary"
              size="sm"
              icon="bi-wrench-adjustable"
              onClick={() => navigate(`/manutencoes?veiculoId=${v.id}`)}
            />
          )}
        />
      </Card>

      <Modal
        show={Boolean(veiculoParaExcluir)}
        title="Confirmar Exclusão de Veículo"
        message={
          veiculoParaExcluir
            ? `Deseja realmente excluir o veículo de placa ${veiculoParaExcluir.placa}?`
            : ""
        }
        confirmLabel="Excluir Veículo"
        loading={excluindo}
        onClose={() => setVeiculoParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      />
    </div>
  );
}
