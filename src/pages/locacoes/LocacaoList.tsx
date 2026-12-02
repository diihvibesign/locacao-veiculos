import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table, type TableColumn } from "../../components/Table";
import { formatarMoeda } from "../../models/Categoria";
import type { Cliente } from "../../models/Cliente";
import {
  formatarDataHora,
  labelStatusLocacao,
  type Locacao,
  type StatusLocacao,
} from "../../models/Locacao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { clienteService } from "../../service/clienteService";
import { contratoService } from "../../service/contratoService";
import { locacaoService } from "../../service/locacaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { notaFiscalService } from "../../service/notaFiscalService";
import { pagamentoService } from "../../service/pagamentoService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

interface FeedbackState {
  type: AlertType;
  message: string;
}

export function LocacaoList() {
  const navigate = useNavigate();
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);

  const [filtroStatus, setFiltroStatus] = useState<string>("");
  const [filtroClienteId, setFiltroClienteId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const [locacaoParaCancelar, setLocacaoParaCancelar] = useState<Locacao | null>(null);
  const [locacaoParaExcluir, setLocacaoParaExcluir] = useState<Locacao | null>(null);
  const [processando, setProcessando] = useState<boolean>(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [listaLocacoes, listaClientes, listaVeiculos, listaModelos, listaMarcas] =
        await Promise.all([
          locacaoService.listar(),
          clienteService.listar(),
          veiculoService.listar(),
          modeloService.listar(),
          marcaService.listar(),
        ]);
      setLocacoes(listaLocacoes);
      setClientes(listaClientes);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar as locações." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const nomeCliente = (clienteId: string): string =>
    clientes.find((c) => c.id === clienteId)?.nome ?? "—";

  const descreverVeiculo = (veiculoId: string): string => {
    const v = veiculos.find((item) => item.id === veiculoId);
    if (!v) return "—";
    const mod = modelos.find((m) => m.id === v.modeloId);
    const mar = mod ? marcas.find((ma) => ma.id === mod.marcaId) : undefined;
    return `${v.placa} · ${mar?.nome ?? ""} ${mod?.nome ?? ""}`.trim();
  };

  const classeStatus = (status: StatusLocacao): string => {
    switch (status) {
      case "ABERTA":
        return "ag-status-aberta";
      case "FINALIZADA":
        return "ag-status-finalizada";
      case "CANCELADA":
        return "ag-status-cancelada";
    }
  };

  const locacoesFiltradas = locacoes
    .filter((l) => (!filtroStatus ? true : l.status === filtroStatus))
    .filter((l) => (!filtroClienteId ? true : l.clienteId === filtroClienteId))
    .sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada));

  const confirmarCancelamento = async () => {
    if (!locacaoParaCancelar?.id) return;
    setProcessando(true);
    try {
      const atualizada = await locacaoService.atualizar(locacaoParaCancelar.id, {
        ...locacaoParaCancelar,
        status: "CANCELADA",
      });
      setLocacoes((prev) => prev.map((item) => (item.id === atualizada.id ? atualizada : item)));
      setFeedback({
        type: "success",
        message: `Locação #${atualizada.id} cancelada com sucesso. O veículo voltou a ficar disponível.`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao cancelar a locação." });
    } finally {
      setProcessando(false);
      setLocacaoParaCancelar(null);
    }
  };

  const confirmarExclusao = async () => {
    if (!locacaoParaExcluir?.id) return;
    setProcessando(true);
    try {
      const [contrato, vistorias, pagamentos, notaFiscal] = await Promise.all([
        contratoService.buscarPorLocacao(locacaoParaExcluir.id),
        vistoriaService.listarPorLocacao(locacaoParaExcluir.id),
        pagamentoService.listarPorLocacao(locacaoParaExcluir.id),
        notaFiscalService.buscarPorLocacao(locacaoParaExcluir.id),
      ]);

      const totalDependentes =
        (contrato ? 1 : 0) + vistorias.length + pagamentos.length + (notaFiscal ? 1 : 0);

      if (totalDependentes > 0) {
        setFeedback({
          type: "warning",
          message: `Não é possível excluir a locação #${locacaoParaExcluir.id} pois existem documentos vinculados (contrato, vistorias, pagamentos ou nota fiscal — RN06).`,
        });
        setLocacaoParaExcluir(null);
        return;
      }

      await locacaoService.excluir(locacaoParaExcluir.id);
      setLocacoes((prev) => prev.filter((item) => item.id !== locacaoParaExcluir.id));
      setFeedback({
        type: "success",
        message: `Locação #${locacaoParaExcluir.id} excluída com sucesso.`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir a locação." });
    } finally {
      setProcessando(false);
      setLocacaoParaExcluir(null);
    }
  };

  const columns: TableColumn<Locacao>[] = [
    {
      header: "Código",
      render: (l) => <span className="ag-mono text-secondary">#{l.id}</span>,
    },
    {
      header: "Cliente",
      render: (l) => <span className="fw-medium">{nomeCliente(l.clienteId)}</span>,
    },
    {
      header: "Veículo",
      render: (l) => <span className="small">{descreverVeiculo(l.veiculoId)}</span>,
    },
    {
      header: "Período",
      render: (l) => (
        <div className="small ag-tabular">
          <div>Retirada: {formatarDataHora(l.dataRetirada)}</div>
          <div className="text-secondary">
            {l.dataDevolucaoReal
              ? `Devolvido: ${formatarDataHora(l.dataDevolucaoReal)}`
              : `Prevista: ${formatarDataHora(l.dataDevolucaoPrevista)}`}
          </div>
        </div>
      ),
    },
    {
      header: "Valor Total",
      align: "end",
      render: (l) => <span className="ag-mono fw-semibold">{formatarMoeda(l.valorTotal)}</span>,
    },
    {
      header: "Status",
      render: (l) => (
        <span className={`ag-status-text ${classeStatus(l.status)}`}>
          {labelStatusLocacao(l.status)}
        </span>
      ),
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Gestão de Locações</h1>
          <p className="text-secondary small mb-0">
            Acompanhe retiradas, devoluções, contratos, vistorias, pagamentos e notas fiscais (RF14).
          </p>
        </div>
        <Button
          label="Nova Locação"
          variant="primary"
          icon="bi-plus-lg"
          onClick={() => navigate("/locacoes/nova")}
        />
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <Select
            label="Filtrar por Status"
            name="filtroStatus"
            value={filtroStatus}
            placeholder="Todos os status"
            options={[
              { value: "ABERTA", label: "Aberta" },
              { value: "FINALIZADA", label: "Finalizada" },
              { value: "CANCELADA", label: "Cancelada" },
            ]}
            onChange={setFiltroStatus}
            className="mb-0"
          />
        </div>
        <div className="col-12 col-md-5">
          <Select
            label="Filtrar por Cliente"
            name="filtroClienteId"
            value={filtroClienteId}
            placeholder="Todos os clientes"
            options={clientes.map((c) => ({
              value: c.id ?? "",
              label: `${c.nome} (${c.cpf})`,
            }))}
            onChange={setFiltroClienteId}
            className="mb-0"
          />
        </div>
      </div>

      <Card
        title="Locações Registradas"
        subtitle={`${locacoesFiltradas.length} locação(ões) exibida(s)`}
        bodyClassName="p-0"
      >
        <Table<Locacao>
          columns={columns}
          data={locacoesFiltradas}
          getRowKey={(l) => l.id ?? `${l.clienteId}-${l.dataRetirada}`}
          loading={loading}
          emptyMessage="Nenhuma locação encontrada para os filtros selecionados."
          onDelete={(l) => setLocacaoParaExcluir(l)}
          extraActions={(l) => (
            <>
              <Button
                label="Detalhes"
                variant="outline-primary"
                size="sm"
                icon="bi-eye"
                onClick={() => navigate(`/locacoes/${l.id}`)}
              />
              {l.status === "ABERTA" ? (
                <>
                  <Button
                    label="Devolver"
                    variant="success"
                    size="sm"
                    icon="bi-check2-circle"
                    onClick={() => navigate(`/locacoes/${l.id}/devolucao`)}
                  />
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => setLocacaoParaCancelar(l)}
                  />
                </>
              ) : null}
            </>
          )}
        />
      </Card>

      <Modal
        show={Boolean(locacaoParaCancelar)}
        title="Confirmar Cancelamento da Locação"
        message={
          locacaoParaCancelar
            ? `Deseja cancelar a locação #${locacaoParaCancelar.id}? O veículo ficará imediatamente disponível para novas locações.`
            : ""
        }
        confirmLabel="Cancelar Locação"
        confirmVariant="warning"
        loading={processando}
        onClose={() => setLocacaoParaCancelar(null)}
        onConfirm={() => void confirmarCancelamento()}
      />

      <Modal
        show={Boolean(locacaoParaExcluir)}
        title="Confirmar Exclusão de Locação"
        message={
          locacaoParaExcluir
            ? `Deseja realmente excluir o registro da locação #${locacaoParaExcluir.id}?`
            : ""
        }
        confirmLabel="Excluir Locação"
        loading={processando}
        onClose={() => setLocacaoParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      />
    </div>
  );
}
