import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { formatarMoeda, type Categoria } from "../../models/Categoria";
import type { Cliente } from "../../models/Cliente";
import {
  calcularDiarias,
  calcularValorLocacao,
  formatarDataHora,
  type Locacao,
} from "../../models/Locacao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { formatarKm, type Veiculo } from "../../models/Veiculo";
import { OPCOES_COMBUSTIVEL, type NivelCombustivel } from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
import { clienteService } from "../../service/clienteService";
import { locacaoService } from "../../service/locacaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

interface ErrosDevolucao {
  dataDevolucaoReal?: string;
  kmDevolucao?: string;
  observacoes?: string;
}

function obterAgoraLocalIso(): string {
  const agora = new Date();
  const offsetMs = agora.getTimezoneOffset() * 60000;
  return new Date(agora.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function DevolucaoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [marca, setMarca] = useState<Marca | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);

  const [dataDevolucaoReal, setDataDevolucaoReal] = useState<string>(obterAgoraLocalIso());
  const [kmDevolucao, setKmDevolucao] = useState<number>(0);
  const [nivelCombustivel, setNivelCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoes, setObservacoes] = useState<string>(
    "Veículo devolvido em boas condições de uso, sem novas avarias."
  );

  const [erros, setErros] = useState<ErrosDevolucao>({});
  const [erroGeral, setErroGeral] = useState<string>("");
  const [carregando, setCarregando] = useState<boolean>(true);
  const [salvando, setSalvando] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;
    const carregar = async () => {
      try {
        const dadosLocacao = await locacaoService.buscarPorId(id);
        setLocacao(dadosLocacao);
        setKmDevolucao(dadosLocacao.kmRetirada);

        const [dadosCliente, dadosVeiculo] = await Promise.all([
          clienteService.buscarPorId(dadosLocacao.clienteId),
          veiculoService.buscarPorId(dadosLocacao.veiculoId),
        ]);
        setCliente(dadosCliente);
        setVeiculo(dadosVeiculo);

        const dadosModelo = await modeloService.buscarPorId(dadosVeiculo.modeloId);
        setModelo(dadosModelo);

        const [dadosMarca, dadosCategoria] = await Promise.all([
          marcaService.buscarPorId(dadosModelo.marcaId),
          categoriaService.buscarPorId(dadosModelo.categoriaId),
        ]);
        setMarca(dadosMarca);
        setCategoria(dadosCategoria);
      } catch {
        setErroGeral("Não foi possível carregar os dados da locação para devolução.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, [id]);

  const valorDiaria = categoria?.valorLocacao ?? 0;
  const diariasReais = locacao ? calcularDiarias(locacao.dataRetirada, dataDevolucaoReal) : 0;
  const valorRecalculado = locacao
    ? calcularValorLocacao(locacao.dataRetirada, dataDevolucaoReal, valorDiaria)
    : 0;
  const kmPercorridos = locacao ? kmDevolucao - locacao.kmRetirada : 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!locacao?.id || !veiculo?.id) return;

    const novosErros: ErrosDevolucao = {};

    if (!dataDevolucaoReal) {
      novosErros.dataDevolucaoReal = "Informe a data e hora real da devolução.";
    } else if (
      new Date(dataDevolucaoReal).getTime() <= new Date(locacao.dataRetirada).getTime()
    ) {
      novosErros.dataDevolucaoReal =
        "A data de devolução real deve ser posterior à data de retirada.";
    }

    if (Number.isNaN(kmDevolucao) || kmDevolucao < locacao.kmRetirada) {
      novosErros.kmDevolucao = `O km de devolução não pode ser menor que o km de retirada (${formatarKm(
        locacao.kmRetirada
      )}) (RN04).`;
    }

    if (observacoes.trim().length < 3) {
      novosErros.observacoes = "Registre as observações da vistoria de devolução.";
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setErros({});
    setErroGeral("");
    setSalvando(true);

    try {
      await Promise.all([
        vistoriaService.criar({
          tipo: "DEVOLUCAO",
          data: dataDevolucaoReal,
          km: Number(kmDevolucao),
          nivelCombustivel,
          observacoes: observacoes.trim(),
          locacaoId: locacao.id,
        }),
        locacaoService.atualizar(locacao.id, {
          ...locacao,
          dataDevolucaoReal,
          kmDevolucao: Number(kmDevolucao),
          valorTotal: valorRecalculado,
          status: "FINALIZADA",
        }),
        veiculoService.atualizar(veiculo.id, {
          ...veiculo,
          kmRodado: Number(kmDevolucao),
        }),
      ]);

      navigate(`/locacoes/${locacao.id}`);
    } catch {
      setErroGeral("Erro ao finalizar a locação e registrar a devolução.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">
            Registrar Devolução {locacao ? `— Locação #${locacao.id}` : ""}
          </h1>
          <p className="text-secondary small mb-0">
            Registra a vistoria de devolução, recalcula o valor final e atualiza o hodômetro do veículo (RF11, RN04).
          </p>
        </div>
        <Button
          label="Voltar aos Detalhes"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate(id ? `/locacoes/${id}` : "/locacoes")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      {carregando ? (
        <p className="text-secondary">Carregando dados da locação...</p>
      ) : !locacao ? (
        <Alert type="warning" message="Locação não encontrada." />
      ) : locacao.status !== "ABERTA" ? (
        <Alert
          type="info"
          message={`Esta locação já está com status ${locacao.status} e não pode receber devolução.`}
        />
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <Card title="Vistoria de Devolução">
                <div className="row">
                  <div className="col-md-6">
                    <Input
                      label="Data e Hora Real da Devolução"
                      name="dataDevolucaoReal"
                      type="datetime-local"
                      value={dataDevolucaoReal}
                      onChange={setDataDevolucaoReal}
                      error={erros.dataDevolucaoReal}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <Input
                      label="Quilometragem na Devolução (km)"
                      name="kmDevolucao"
                      type="number"
                      min={locacao.kmRetirada}
                      value={kmDevolucao}
                      onChange={(valor) => setKmDevolucao(Number(valor) || 0)}
                      helperText={`Quilometragem na retirada: ${formatarKm(locacao.kmRetirada)}`}
                      error={erros.kmDevolucao}
                      required
                    />
                  </div>
                </div>

                <Select
                  label="Nível de Combustível na Devolução"
                  name="nivelCombustivel"
                  value={nivelCombustivel}
                  placeholder=""
                  options={OPCOES_COMBUSTIVEL}
                  onChange={(valor) => setNivelCombustivel(valor as NivelCombustivel)}
                  required
                />

                <TextArea
                  label="Observações da Vistoria de Devolução"
                  name="observacoes"
                  rows={4}
                  value={observacoes}
                  onChange={setObservacoes}
                  placeholder="Informe estado geral do veículo, eventuais avarias, limpeza e combustível..."
                  error={erros.observacoes}
                  required
                />
              </Card>
            </div>

            <div className="col-12 col-lg-4">
              <Card title="Recálculo da Locação">
                <dl className="row small mb-3">
                  <dt className="col-5 text-secondary fw-normal">Cliente</dt>
                  <dd className="col-7 text-end fw-medium">{cliente?.nome ?? "—"}</dd>

                  <dt className="col-5 text-secondary fw-normal">Veículo</dt>
                  <dd className="col-7 text-end">
                    <span className="ag-mono fw-semibold">{veiculo?.placa}</span> · {marca?.nome}{" "}
                    {modelo?.nome}
                  </dd>

                  <dt className="col-5 text-secondary fw-normal">Retirada</dt>
                  <dd className="col-7 text-end ag-tabular">
                    {formatarDataHora(locacao.dataRetirada)}
                  </dd>

                  <dt className="col-5 text-secondary fw-normal">Km Percorridos</dt>
                  <dd className="col-7 text-end ag-mono">
                    {kmPercorridos >= 0 ? formatarKm(kmPercorridos) : "Inválido"}
                  </dd>

                  <dt className="col-5 text-secondary fw-normal">Diárias Reais</dt>
                  <dd className="col-7 text-end ag-mono">
                    {diariasReais > 0 ? `${diariasReais} × ${formatarMoeda(valorDiaria)}` : "—"}
                  </dd>
                </dl>

                <hr />

                <div className="d-flex justify-content-between align-items-baseline mb-3">
                  <span className="fw-semibold text-secondary">Valor Final</span>
                  <span className="fs-4 fw-bold ag-mono text-dark">
                    {formatarMoeda(valorRecalculado)}
                  </span>
                </div>

                <p className="small text-secondary mb-4">
                  Ao finalizar, o status mudará para <strong>Finalizada</strong>, o{" "}
                  <code>kmRodado</code> do veículo será atualizado e a emissão da{" "}
                  <strong>Nota Fiscal</strong> será liberada.
                </p>

                <div className="d-grid gap-2">
                  <Button
                    label={salvando ? "Finalizando..." : "Finalizar Locação"}
                    variant="success"
                    type="submit"
                    disabled={salvando}
                  />
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate(`/locacoes/${locacao.id}`)}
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
