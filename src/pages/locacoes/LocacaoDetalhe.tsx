import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table, type TableColumn } from "../../components/Table";
import { formatarMoeda, type Categoria } from "../../models/Categoria";
import type { Cliente } from "../../models/Cliente";
import type { Contrato } from "../../models/Contrato";
import {
  formatarData,
  formatarDataHora,
  labelStatusLocacao,
  type Locacao,
} from "../../models/Locacao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { gerarNumeroNotaFiscal, type NotaFiscal } from "../../models/NotaFiscal";
import {
  labelFormaPagamento,
  labelStatusPagamento,
  OPCOES_FORMA_PAGAMENTO,
  OPCOES_STATUS_PAGAMENTO,
  type FormaPagamento,
  type Pagamento,
  type StatusPagamento,
} from "../../models/Pagamento";
import { formatarKm, type Veiculo } from "../../models/Veiculo";
import type { Vistoria } from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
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

function obterAgoraLocalIso(): string {
  const agora = new Date();
  const offsetMs = agora.getTimezoneOffset() * 60000;
  return new Date(agora.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function LocacaoDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [marca, setMarca] = useState<Marca | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [contrato, setContrato] = useState<Contrato | null>(null);
  const [vistorias, setVistorias] = useState<Vistoria[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [notaFiscal, setNotaFiscal] = useState<NotaFiscal | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  // Estado do formulário de novo pagamento (RF12)
  const [pagData, setPagData] = useState<string>(obterAgoraLocalIso());
  const [pagValor, setPagValor] = useState<string>("");
  const [pagForma, setPagForma] = useState<FormaPagamento>("PIX");
  const [pagStatus, setPagStatus] = useState<StatusPagamento>("PAGO");
  const [erroPagamento, setErroPagamento] = useState<string>("");
  const [salvandoPagamento, setSalvandoPagamento] = useState<boolean>(false);

  const [pagamentoParaExcluir, setPagamentoParaExcluir] = useState<Pagamento | null>(null);
  const [excluindoPagamento, setExcluindoPagamento] = useState<boolean>(false);
  const [emitindoNf, setEmitindoNf] = useState<boolean>(false);

  const carregarDetalhes = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const dadosLocacao = await locacaoService.buscarPorId(id);
      setLocacao(dadosLocacao);

      const [
        dadosCliente,
        dadosVeiculo,
        dadosContrato,
        listaVistorias,
        listaPagamentos,
        dadosNotaFiscal,
      ] = await Promise.all([
        clienteService.buscarPorId(dadosLocacao.clienteId),
        veiculoService.buscarPorId(dadosLocacao.veiculoId),
        contratoService.buscarPorLocacao(id),
        vistoriaService.listarPorLocacao(id),
        pagamentoService.listarPorLocacao(id),
        notaFiscalService.buscarPorLocacao(id),
      ]);

      setCliente(dadosCliente);
      setVeiculo(dadosVeiculo);
      setContrato(dadosContrato);
      setVistorias(listaVistorias);
      setPagamentos(listaPagamentos);
      setNotaFiscal(dadosNotaFiscal);

      const dadosModelo = await modeloService.buscarPorId(dadosVeiculo.modeloId);
      setModelo(dadosModelo);

      const [dadosMarca, dadosCategoria] = await Promise.all([
        marcaService.buscarPorId(dadosModelo.marcaId),
        categoriaService.buscarPorId(dadosModelo.categoriaId),
      ]);
      setMarca(dadosMarca);
      setCategoria(dadosCategoria);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar os detalhes da locação." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDetalhes();
  }, [id]);

  const totalPago = pagamentos
    .filter((p) => p.status === "PAGO")
    .reduce((acc, item) => acc + item.valor, 0);
  const saldoRestante = locacao ? Math.max(0, Number((locacao.valorTotal - totalPago).toFixed(2))) : 0;

  const handleAdicionarPagamento = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!locacao?.id) return;

    const valorNum = Number(pagValor);
    if (!pagValor || Number.isNaN(valorNum) || valorNum <= 0) {
      setErroPagamento("Informe um valor de pagamento maior que zero.");
      return;
    }

    setErroPagamento("");
    setSalvandoPagamento(true);
    try {
      const novo = await pagamentoService.criar({
        data: pagData,
        valor: Number(valorNum.toFixed(2)),
        forma: pagForma,
        status: pagStatus,
        locacaoId: locacao.id,
      });
      setPagamentos((prev) => [...prev, novo]);
      setPagValor("");
      setPagData(obterAgoraLocalIso());
      setFeedback({ type: "success", message: "Pagamento registrado com sucesso (RF12)." });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao registrar o pagamento." });
    } finally {
      setSalvandoPagamento(false);
    }
  };

  const handleConfirmarPagamento = async (pag: Pagamento) => {
    if (!pag.id) return;
    try {
      const atualizado = await pagamentoService.atualizar(pag.id, { ...pag, status: "PAGO" });
      setPagamentos((prev) => prev.map((item) => (item.id === atualizado.id ? atualizado : item)));
      setFeedback({ type: "success", message: "Status do pagamento atualizado para Pago." });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao atualizar status do pagamento." });
    }
  };

  const confirmarExclusaoPagamento = async () => {
    if (!pagamentoParaExcluir?.id) return;
    setExcluindoPagamento(true);
    try {
      await pagamentoService.excluir(pagamentoParaExcluir.id);
      setPagamentos((prev) => prev.filter((item) => item.id !== pagamentoParaExcluir.id));
      setFeedback({ type: "success", message: "Pagamento excluído." });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir o pagamento." });
    } finally {
      setExcluindoPagamento(false);
      setPagamentoParaExcluir(null);
    }
  };

  const handleEmitirNotaFiscal = async () => {
    if (!locacao?.id) return;
    if (locacao.status !== "FINALIZADA") {
      setFeedback({
        type: "warning",
        message: "A Nota Fiscal só pode ser emitida para locações com status Finalizada (RN05).",
      });
      return;
    }
    if (notaFiscal) {
      setFeedback({
        type: "warning",
        message: "Esta locação já possui uma Nota Fiscal emitida (RF13).",
      });
      return;
    }

    setEmitindoNf(true);
    try {
      const existentes = await notaFiscalService.listar();
      const emitida = await notaFiscalService.criar({
        numero: gerarNumeroNotaFiscal(existentes.length),
        serie: "001",
        dataEmissao: new Date().toISOString().slice(0, 10),
        valor: locacao.valorTotal,
        locacaoId: locacao.id,
      });
      setNotaFiscal(emitida);
      setFeedback({
        type: "success",
        message: `Nota Fiscal ${emitida.numero} emitida com sucesso (RF13).`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao emitir a Nota Fiscal." });
    } finally {
      setEmitindoNf(false);
    }
  };

  const classeStatusPagamento = (status: StatusPagamento): string => {
    switch (status) {
      case "PAGO":
        return "ag-status-pago";
      case "PENDENTE":
        return "ag-status-pendente";
      case "ESTORNADO":
        return "ag-status-estornado";
    }
  };

  const colunasPagamento: TableColumn<Pagamento>[] = [
    {
      header: "Data",
      render: (p) => <span className="ag-mono small">{formatarDataHora(p.data)}</span>,
    },
    {
      header: "Forma",
      render: (p) => labelFormaPagamento(p.forma),
    },
    {
      header: "Status",
      render: (p) => (
        <span className={`ag-status-text ${classeStatusPagamento(p.status)}`}>
          {labelStatusPagamento(p.status)}
        </span>
      ),
    },
    {
      header: "Valor",
      align: "end",
      render: (p) => <span className="ag-mono fw-semibold">{formatarMoeda(p.valor)}</span>,
    },
  ];

  const classeStatusLocacao =
    locacao?.status === "FINALIZADA"
      ? "ag-status-finalizada"
      : locacao?.status === "CANCELADA"
        ? "ag-status-cancelada"
        : "ag-status-aberta";

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">
            Detalhes da Locação {locacao ? `#${locacao.id}` : ""}
          </h1>
          {locacao ? (
            <div className="small text-secondary d-flex flex-wrap align-items-center gap-2">
              <span className={`ag-status-text ${classeStatusLocacao}`}>
                {labelStatusLocacao(locacao.status)}
              </span>
              <span aria-hidden="true">·</span>
              <span>Retirada: {formatarDataHora(locacao.dataRetirada)}</span>
              <span aria-hidden="true">·</span>
              <span className="ag-mono fw-semibold text-dark">
                Total: {formatarMoeda(locacao.valorTotal)}
              </span>
            </div>
          ) : null}
        </div>
        <div className="d-flex gap-2">
          {locacao?.status === "ABERTA" ? (
            <Button
              label="Registrar Devolução"
              variant="success"
              icon="bi-check2-circle"
              onClick={() => navigate(`/locacoes/${locacao.id}/devolucao`)}
            />
          ) : null}
          <Button
            label="Voltar"
            variant="outline-secondary"
            icon="bi-arrow-left"
            onClick={() => navigate("/locacoes")}
          />
        </div>
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      {loading ? (
        <p className="text-secondary">Carregando informações da locação...</p>
      ) : !locacao ? (
        <Alert type="warning" message="Locação não encontrada." />
      ) : (
        <div className="row g-4">
          {/* Cliente */}
          <div className="col-12 col-lg-6">
            <Card title="Cliente Locatário">
              {cliente ? (
                <dl className="row small mb-0">
                  <dt className="col-4 text-secondary fw-normal">Nome</dt>
                  <dd className="col-8 fw-medium">{cliente.nome}</dd>

                  <dt className="col-4 text-secondary fw-normal">CPF</dt>
                  <dd className="col-8 ag-mono">{cliente.cpf}</dd>

                  <dt className="col-4 text-secondary fw-normal">CNH</dt>
                  <dd className="col-8 ag-mono">
                    {cliente.cnh} · Validade {formatarData(cliente.validadeCnh)}
                  </dd>

                  <dt className="col-4 text-secondary fw-normal">Contato</dt>
                  <dd className="col-8">
                    {cliente.telefone} · {cliente.email}
                  </dd>

                  <dt className="col-4 text-secondary fw-normal mb-0">Endereço</dt>
                  <dd className="col-8 mb-0">{cliente.endereco}</dd>
                </dl>
              ) : (
                <p className="text-secondary mb-0">Cliente não encontrado.</p>
              )}
            </Card>
          </div>

          {/* Veículo e datas */}
          <div className="col-12 col-lg-6">
            <Card title="Veículo e Período da Locação">
              <dl className="row small mb-0">
                <dt className="col-5 text-secondary fw-normal">Veículo</dt>
                <dd className="col-7 fw-medium">
                  {marca?.nome} {modelo?.nome} ({veiculo?.cor})
                </dd>

                <dt className="col-5 text-secondary fw-normal">Placa / Chassi</dt>
                <dd className="col-7 ag-mono">
                  {veiculo?.placa} · {veiculo?.chassi}
                </dd>

                <dt className="col-5 text-secondary fw-normal">Categoria / Diária</dt>
                <dd className="col-7">
                  {categoria?.nome ?? "—"} ·{" "}
                  <span className="ag-mono">
                    {categoria ? formatarMoeda(categoria.valorLocacao) : "—"}/dia
                  </span>
                </dd>

                <dt className="col-5 text-secondary fw-normal">Devolução Prevista</dt>
                <dd className="col-7 ag-tabular">
                  {formatarDataHora(locacao.dataDevolucaoPrevista)}
                </dd>

                <dt className="col-5 text-secondary fw-normal">Devolução Real</dt>
                <dd className="col-7 ag-tabular">
                  {locacao.dataDevolucaoReal ? formatarDataHora(locacao.dataDevolucaoReal) : "Pendente"}
                </dd>

                <dt className="col-5 text-secondary fw-normal mb-0">Quilometragem</dt>
                <dd className="col-7 ag-mono mb-0">
                  Retirada: {formatarKm(locacao.kmRetirada)}
                  {locacao.kmDevolucao !== undefined
                    ? ` → Devolução: ${formatarKm(locacao.kmDevolucao)}`
                    : ""}
                </dd>
              </dl>
            </Card>
          </div>

          {/* Contrato (1:1) */}
          <div className="col-12 col-lg-7">
            <Card
              title="Contrato de Locação (1:1)"
              subtitle={
                contrato
                  ? `Número ${contrato.numero} · Emitido em ${formatarData(contrato.dataEmissao)}`
                  : undefined
              }
            >
              {contrato ? (
                <p className="small text-secondary mb-0 lh-base">{contrato.termos}</p>
              ) : (
                <p className="text-secondary small mb-0">
                  Nenhum contrato associado a esta locação.
                </p>
              )}
            </Card>
          </div>

          {/* Nota Fiscal (1:0..1) */}
          <div className="col-12 col-lg-5">
            <Card
              title="Nota Fiscal (RF13 / RN05)"
              subtitle="Máximo de uma nota fiscal por locação finalizada"
              headerAction={
                !notaFiscal && locacao.status === "FINALIZADA" ? (
                  <Button
                    label={emitindoNf ? "Emitindo..." : "Emitir Nota Fiscal"}
                    variant="primary"
                    size="sm"
                    icon="bi-receipt"
                    disabled={emitindoNf}
                    onClick={() => void handleEmitirNotaFiscal()}
                  />
                ) : null
              }
            >
              {notaFiscal ? (
                <dl className="row small mb-0">
                  <dt className="col-5 text-secondary fw-normal">Número</dt>
                  <dd className="col-7 ag-mono fw-semibold">{notaFiscal.numero}</dd>

                  <dt className="col-5 text-secondary fw-normal">Série</dt>
                  <dd className="col-7 ag-mono">{notaFiscal.serie}</dd>

                  <dt className="col-5 text-secondary fw-normal">Data de Emissão</dt>
                  <dd className="col-7 ag-tabular">{formatarData(notaFiscal.dataEmissao)}</dd>

                  <dt className="col-5 text-secondary fw-normal mb-0">Valor Fiscal</dt>
                  <dd className="col-7 ag-mono fw-semibold text-dark mb-0">
                    {formatarMoeda(notaFiscal.valor)}
                  </dd>
                </dl>
              ) : locacao.status === "FINALIZADA" ? (
                <p className="small text-secondary mb-0">
                  Locação finalizada e apta para emissão. Clique em{" "}
                  <strong>Emitir Nota Fiscal</strong> para gerar o documento fiscal.
                </p>
              ) : (
                <p className="small text-secondary mb-0">
                  A Nota Fiscal só pode ser emitida após o registro da devolução e finalização da
                  locação (RN05).
                </p>
              )}
            </Card>
          </div>

          {/* Vistorias (1:1..N) */}
          <div className="col-12">
            <Card
              title="Vistorias de Retirada e Devolução (1:1..N)"
              subtitle="Registro fotográfico/técnico de hodômetro, combustível e estado do veículo"
            >
              {vistorias.length === 0 ? (
                <p className="small text-secondary mb-0">Nenhuma vistoria registrada.</p>
              ) : (
                <div className="row g-3">
                  {vistorias.map((vist) => (
                    <div key={vist.id ?? `${vist.tipo}-${vist.data}`} className="col-12 col-md-6">
                      <div className="p-3 bg-light rounded-3 border h-100">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="fw-semibold small text-dark">
                            Vistoria de {vist.tipo === "RETIRADA" ? "Retirada" : "Devolução"}
                          </span>
                          <span className="small ag-mono text-secondary">
                            {formatarDataHora(vist.data)}
                          </span>
                        </div>
                        <div className="small text-secondary mb-2">
                          Hodômetro: <strong className="ag-mono text-dark">{formatarKm(vist.km)}</strong>
                          <span className="mx-2" aria-hidden="true">·</span>
                          Combustível: <strong className="text-dark">{vist.nivelCombustivel}</strong>
                        </div>
                        <p className="small text-secondary mb-0">{vist.observacoes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Pagamentos (1:0..N) — RF12 */}
          <div className="col-12">
            <Card
              title="Pagamentos da Locação (RF12)"
              subtitle={`Total da Locação: ${formatarMoeda(locacao.valorTotal)} · Total Pago: ${formatarMoeda(
                totalPago
              )} · Saldo Restante: ${formatarMoeda(saldoRestante)}`}
            >
              <div className="row g-4">
                <div className="col-12 col-lg-7">
                  <Table<Pagamento>
                    columns={colunasPagamento}
                    data={pagamentos}
                    getRowKey={(p) => p.id ?? `${p.data}-${p.valor}`}
                    emptyMessage="Nenhum pagamento lançado para esta locação."
                    onDelete={(p) => setPagamentoParaExcluir(p)}
                    extraActions={(p) =>
                      p.status === "PENDENTE" ? (
                        <Button
                          label="Marcar Pago"
                          variant="outline-success"
                          size="sm"
                          onClick={() => void handleConfirmarPagamento(p)}
                        />
                      ) : null
                    }
                  />
                </div>

                <div className="col-12 col-lg-5">
                  <div className="p-3 bg-light rounded-3 border">
                    <h3 className="h6 fw-semibold mb-3">Registrar Novo Pagamento</h3>
                    <form onSubmit={(e) => void handleAdicionarPagamento(e)} noValidate>
                      <Input
                        label="Data e Hora"
                        name="pagData"
                        type="datetime-local"
                        value={pagData}
                        onChange={setPagData}
                        required
                      />
                      <Input
                        label="Valor (R$)"
                        name="pagValor"
                        type="number"
                        step="0.01"
                        min="1"
                        value={pagValor}
                        onChange={setPagValor}
                        placeholder={
                          saldoRestante > 0 ? `Saldo sugerido: ${saldoRestante.toFixed(2)}` : "0.00"
                        }
                        error={erroPagamento}
                        required
                      />
                      <div className="row">
                        <div className="col-sm-6">
                          <Select
                            label="Forma"
                            name="pagForma"
                            value={pagForma}
                            placeholder=""
                            options={OPCOES_FORMA_PAGAMENTO}
                            onChange={(valor) => setPagForma(valor as FormaPagamento)}
                          />
                        </div>
                        <div className="col-sm-6">
                          <Select
                            label="Status"
                            name="pagStatus"
                            value={pagStatus}
                            placeholder=""
                            options={OPCOES_STATUS_PAGAMENTO}
                            onChange={(valor) => setPagStatus(valor as StatusPagamento)}
                          />
                        </div>
                      </div>
                      <div className="d-grid">
                        <Button
                          label={salvandoPagamento ? "Registrando..." : "Adicionar Pagamento"}
                          variant="primary"
                          type="submit"
                          size="sm"
                          disabled={salvandoPagamento}
                        />
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      <Modal
        show={Boolean(pagamentoParaExcluir)}
        title="Confirmar Exclusão de Pagamento"
        message={
          pagamentoParaExcluir
            ? `Deseja remover o pagamento de ${formatarMoeda(pagamentoParaExcluir.valor)}?`
            : ""
        }
        confirmLabel="Excluir Pagamento"
        loading={excluindoPagamento}
        onClose={() => setPagamentoParaExcluir(null)}
        onConfirm={() => void confirmarExclusaoPagamento()}
      />
    </div>
  );
}
