import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { formatarMoeda, type Categoria } from "../../models/Categoria";
import { isCnhVencida, type Cliente } from "../../models/Cliente";
import { gerarNumeroContrato, gerarTermosContrato } from "../../models/Contrato";
import {
  calcularDiarias,
  calcularValorLocacao,
  formatarData,
  locacaoInicial,
  type Locacao,
} from "../../models/Locacao";
import type { Manutencao } from "../../models/Manutencao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { formatarKm, type Veiculo } from "../../models/Veiculo";
import {
  OPCOES_COMBUSTIVEL,
  type NivelCombustivel,
  type Vistoria,
} from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
import { clienteService } from "../../service/clienteService";
import { contratoService } from "../../service/contratoService";
import { locacaoService } from "../../service/locacaoService";
import { manutencaoService } from "../../service/manutencaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

interface ErrosLocacao {
  clienteId?: string;
  veiculoId?: string;
  dataRetirada?: string;
  dataDevolucaoPrevista?: string;
  kmRetirada?: string;
  observacoesVistoria?: string;
}

function obterAgoraLocalIso(): string {
  const agora = new Date();
  const offsetMs = agora.getTimezoneOffset() * 60000;
  return new Date(agora.getTime() - offsetMs).toISOString().slice(0, 16);
}

function obterAmanhaLocalIso(): string {
  const amanha = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const offsetMs = amanha.getTimezoneOffset() * 60000;
  return new Date(amanha.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function LocacaoForm() {
  const navigate = useNavigate();

  const [form, setForm] = useState<Locacao>({
    ...locacaoInicial,
    dataRetirada: obterAgoraLocalIso(),
    dataDevolucaoPrevista: obterAmanhaLocalIso(),
  });
  const [nivelCombustivel, setNivelCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoesVistoria, setObservacoesVistoria] = useState<string>(
    "Veículo entregue limpo, sem avarias aparentes e documentação conferida."
  );

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);

  const [erros, setErros] = useState<ErrosLocacao>({});
  const [erroGeral, setErroGeral] = useState<string>("");
  const [carregando, setCarregando] = useState<boolean>(true);
  const [salvando, setSalvando] = useState<boolean>(false);

  useEffect(() => {
    const carregar = async () => {
      try {
        const [
          listaClientes,
          listaVeiculos,
          listaModelos,
          listaMarcas,
          listaCategorias,
          listaLocacoes,
          listaManutencoes,
        ] = await Promise.all([
          clienteService.listar(),
          veiculoService.listar(),
          modeloService.listar(),
          marcaService.listar(),
          categoriaService.listar(),
          locacaoService.listar(),
          manutencaoService.listar(),
        ]);

        setClientes(listaClientes);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);
        setLocacoes(listaLocacoes);
        setManutencoes(listaManutencoes);
      } catch {
        setErroGeral("Não foi possível carregar os dados para registro de locação.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, []);

  const veiculosDisponiveis = veiculos.filter((v) => {
    const emLocacaoAberta = locacoes.some((l) => l.veiculoId === v.id && l.status === "ABERTA");
    const emManutencaoAtiva = manutencoes.some(
      (m) => m.veiculoId === v.id && Boolean(m.emAndamento)
    );
    return !emLocacaoAberta && !emManutencaoAtiva;
  });

  const clienteSelecionado = clientes.find((c) => c.id === form.clienteId);
  const clienteComCnhVencida = clienteSelecionado
    ? isCnhVencida(clienteSelecionado.validadeCnh)
    : false;

  const veiculoSelecionado = veiculos.find((v) => v.id === form.veiculoId);
  const modeloSelecionado = veiculoSelecionado
    ? modelos.find((m) => m.id === veiculoSelecionado.modeloId)
    : undefined;
  const marcaSelecionada = modeloSelecionado
    ? marcas.find((ma) => ma.id === modeloSelecionado.marcaId)
    : undefined;
  const categoriaSelecionada = modeloSelecionado
    ? categorias.find((c) => c.id === modeloSelecionado.categoriaId)
    : undefined;

  const valorDiaria = categoriaSelecionada?.valorLocacao ?? 0;
  const numeroDiarias = calcularDiarias(form.dataRetirada, form.dataDevolucaoPrevista);
  const valorPrevisto = calcularValorLocacao(
    form.dataRetirada,
    form.dataDevolucaoPrevista,
    valorDiaria
  );

  const handleSelecionarVeiculo = (veiculoId: string) => {
    const v = veiculos.find((item) => item.id === veiculoId);
    setForm((prev) => ({
      ...prev,
      veiculoId,
      kmRetirada: v ? v.kmRodado : 0,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const novosErros: ErrosLocacao = {};

    if (!form.clienteId || !clienteSelecionado) {
      novosErros.clienteId = "Selecione o cliente locatário.";
    } else if (isCnhVencida(clienteSelecionado.validadeCnh)) {
      novosErros.clienteId = `Cliente com CNH vencida em ${formatarData(
        clienteSelecionado.validadeCnh
      )}. Não é permitido registrar a locação (RN03).`;
    }

    if (!form.veiculoId || !veiculoSelecionado) {
      novosErros.veiculoId = "Selecione um veículo disponível.";
    }

    if (!form.dataRetirada) {
      novosErros.dataRetirada = "Informe a data e hora de retirada.";
    }

    if (!form.dataDevolucaoPrevista) {
      novosErros.dataDevolucaoPrevista = "Informe a data e hora prevista de devolução.";
    } else if (
      form.dataRetirada &&
      new Date(form.dataDevolucaoPrevista).getTime() <= new Date(form.dataRetirada).getTime()
    ) {
      novosErros.dataDevolucaoPrevista =
        "A data de devolução prevista deve ser posterior à data de retirada (RN02).";
    }

    if (Number.isNaN(form.kmRetirada) || form.kmRetirada < 0) {
      novosErros.kmRetirada = "Informe uma quilometragem válida de retirada.";
    }

    if (observacoesVistoria.trim().length < 3) {
      novosErros.observacoesVistoria = "Informe as observações da vistoria de retirada.";
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setErros({});
    setErroGeral("");
    setSalvando(true);

    try {
      const [locacoesAtuais, contratosAtuais] = await Promise.all([
        locacaoService.listar(),
        contratoService.listar(),
      ]);

      const veiculoJaLocado = locacoesAtuais.some(
        (l) => l.veiculoId === form.veiculoId && l.status === "ABERTA"
      );
      if (veiculoJaLocado) {
        setErroGeral("Este veículo já possui uma locação em aberto e não pode ser locado (RN01).");
        setSalvando(false);
        return;
      }

      const novaLocacao = await locacaoService.criar({
        dataRetirada: form.dataRetirada,
        dataDevolucaoPrevista: form.dataDevolucaoPrevista,
        kmRetirada: Number(form.kmRetirada),
        valorTotal: valorPrevisto,
        status: "ABERTA",
        clienteId: form.clienteId,
        veiculoId: form.veiculoId,
      });

      if (!novaLocacao.id) {
        throw new Error("ID da locação não retornado pela API.");
      }

      const numeroContrato = gerarNumeroContrato(contratosAtuais.length);
      const veiculoDesc = `${marcaSelecionada?.nome ?? ""} ${modeloSelecionado?.nome ?? ""}`.trim();

      await Promise.all([
        contratoService.criar({
          numero: numeroContrato,
          dataEmissao: new Date().toISOString().slice(0, 10),
          termos: gerarTermosContrato({
            numero: numeroContrato,
            clienteNome: clienteSelecionado!.nome,
            clienteCpf: clienteSelecionado!.cpf,
            veiculoDescricao: veiculoDesc,
            placa: veiculoSelecionado!.placa,
            categoriaNome: categoriaSelecionada?.nome ?? "Padrão",
            valorDiaria,
            dataRetirada: form.dataRetirada,
            dataDevolucaoPrevista: form.dataDevolucaoPrevista,
          }),
          locacaoId: novaLocacao.id,
        }),
        vistoriaService.criar({
          tipo: "RETIRADA",
          data: form.dataRetirada,
          km: Number(form.kmRetirada),
          nivelCombustivel,
          observacoes: observacoesVistoria.trim(),
          locacaoId: novaLocacao.id,
        } satisfies Vistoria),
      ]);

      navigate(`/locacoes/${novaLocacao.id}`);
    } catch {
      setErroGeral("Ocorreu um erro ao registrar a locação, contrato e vistoria.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Nova Locação</h1>
          <p className="text-secondary small mb-0">
            Registra a locação, gera automaticamente o contrato e grava a vistoria de retirada (RF07–RF10).
          </p>
        </div>
        <Button
          label="Voltar"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate("/locacoes")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      {clienteComCnhVencida && clienteSelecionado ? (
        <Alert
          type="warning"
          message={`Atenção (RN03): A CNH de ${clienteSelecionado.nome} venceu em ${formatarData(
            clienteSelecionado.validadeCnh
          )}. Selecione outro cliente ou atualize a validade da habilitação.`}
        />
      ) : null}

      {carregando ? (
        <p className="text-secondary">Carregando clientes e frota disponível...</p>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <Card title="1. Dados da Locação" className="mb-4">
                <Select
                  label="Cliente Locatário"
                  name="clienteId"
                  value={form.clienteId}
                  options={clientes.map((c) => ({
                    value: c.id ?? "",
                    label: `${c.nome} — CPF ${c.cpf}${
                      isCnhVencida(c.validadeCnh) ? " (CNH VENCIDA)" : ""
                    }`,
                  }))}
                  onChange={(valor) => setForm((prev) => ({ ...prev, clienteId: valor }))}
                  placeholder="Selecione o cliente..."
                  error={erros.clienteId}
                  required
                />

                <Select
                  label={`Veículo Disponível (${veiculosDisponiveis.length} disponível(is) — RN01)`}
                  name="veiculoId"
                  value={form.veiculoId}
                  options={veiculosDisponiveis.map((v) => {
                    const mod = modelos.find((m) => m.id === v.modeloId);
                    const mar = mod ? marcas.find((ma) => ma.id === mod.marcaId) : undefined;
                    const cat = mod ? categorias.find((c) => c.id === mod.categoriaId) : undefined;
                    return {
                      value: v.id ?? "",
                      label: `${v.placa} — ${mar?.nome ?? ""} ${mod?.nome ?? ""} · ${
                        cat?.nome ?? ""
                      } (${cat ? formatarMoeda(cat.valorLocacao) : "—"}/dia)`,
                    };
                  })}
                  onChange={handleSelecionarVeiculo}
                  placeholder={
                    veiculosDisponiveis.length > 0
                      ? "Selecione um veículo disponível..."
                      : "Nenhum veículo disponível no momento"
                  }
                  error={erros.veiculoId}
                  required
                />

                <div className="row">
                  <div className="col-md-6">
                    <Input
                      label="Data e Hora de Retirada"
                      name="dataRetirada"
                      type="datetime-local"
                      value={form.dataRetirada}
                      onChange={(valor) => setForm((prev) => ({ ...prev, dataRetirada: valor }))}
                      error={erros.dataRetirada}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <Input
                      label="Devolução Prevista"
                      name="dataDevolucaoPrevista"
                      type="datetime-local"
                      value={form.dataDevolucaoPrevista}
                      onChange={(valor) =>
                        setForm((prev) => ({ ...prev, dataDevolucaoPrevista: valor }))
                      }
                      error={erros.dataDevolucaoPrevista}
                      required
                    />
                  </div>
                </div>
              </Card>

              <Card title="2. Vistoria de Retirada (Obrigatória — RF10)">
                <div className="row">
                  <div className="col-md-6">
                    <Input
                      label="Quilometragem na Retirada (km)"
                      name="kmRetirada"
                      type="number"
                      min={0}
                      value={form.kmRetirada}
                      onChange={(valor) =>
                        setForm((prev) => ({ ...prev, kmRetirada: Number(valor) || 0 }))
                      }
                      helperText={
                        veiculoSelecionado
                          ? `Hodômetro atual cadastrado: ${formatarKm(veiculoSelecionado.kmRodado)}`
                          : undefined
                      }
                      error={erros.kmRetirada}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <Select
                      label="Nível de Combustível"
                      name="nivelCombustivel"
                      value={nivelCombustivel}
                      placeholder=""
                      options={OPCOES_COMBUSTIVEL}
                      onChange={(valor) => setNivelCombustivel(valor as NivelCombustivel)}
                      required
                    />
                  </div>
                </div>

                <TextArea
                  label="Observações da Vistoria"
                  name="observacoesVistoria"
                  rows={3}
                  value={observacoesVistoria}
                  onChange={setObservacoesVistoria}
                  placeholder="Condições de lataria, pneus, estepe, limpeza e acessórios entregues..."
                  error={erros.observacoesVistoria}
                  required
                />
              </Card>
            </div>

            <div className="col-12 col-lg-4">
              <Card title="Resumo e Cálculo Previsto (RF08)">
                <dl className="row small mb-3">
                  <dt className="col-6 text-secondary fw-normal">Categoria</dt>
                  <dd className="col-6 text-end fw-medium">
                    {categoriaSelecionada?.nome ?? "—"}
                  </dd>

                  <dt className="col-6 text-secondary fw-normal">Valor da Diária</dt>
                  <dd className="col-6 text-end ag-mono">
                    {valorDiaria > 0 ? formatarMoeda(valorDiaria) : "—"}
                  </dd>

                  <dt className="col-6 text-secondary fw-normal">Diárias Previstas</dt>
                  <dd className="col-6 text-end ag-mono">
                    {numeroDiarias > 0 ? `${numeroDiarias} dia(s)` : "—"}
                  </dd>
                </dl>

                <hr />

                <div className="d-flex justify-content-between align-items-baseline mb-3">
                  <span className="fw-semibold text-secondary">Total Previsto</span>
                  <span className="fs-4 fw-bold ag-mono text-dark">
                    {formatarMoeda(valorPrevisto)}
                  </span>
                </div>

                <p className="small text-secondary mb-4">
                  Ao confirmar, o sistema gerará automaticamente o{" "}
                  <strong>Contrato de Locação</strong> (RF09) e registrará a{" "}
                  <strong>Vistoria de Retirada</strong> (RF10).
                </p>

                <div className="d-grid gap-2">
                  <Button
                    label={salvando ? "Registrando Locação..." : "Confirmar Locação"}
                    variant="primary"
                    type="submit"
                    disabled={salvando || clienteComCnhVencida || veiculosDisponiveis.length === 0}
                  />
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate("/locacoes")}
                  />
                </div>
              </Card>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
