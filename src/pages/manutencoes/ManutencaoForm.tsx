import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { manutencaoInicial, type Manutencao } from "../../models/Manutencao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { manutencaoService } from "../../service/manutencaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface ErrosManutencao {
  veiculoId?: string;
  data?: string;
  descricao?: string;
  valor?: string;
}

export function ManutencaoForm() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const modoEdicao = Boolean(id);

  const [form, setForm] = useState<Manutencao>({
    ...manutencaoInicial,
    veiculoId: searchParams.get("veiculoId") ?? "",
  });
  const [valorTexto, setValorTexto] = useState<string>("");
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [erros, setErros] = useState<ErrosManutencao>({});
  const [erroGeral, setErroGeral] = useState<string>("");
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(true);

  useEffect(() => {
    const carregar = async () => {
      try {
        const [listaVeiculos, listaModelos, listaMarcas] = await Promise.all([
          veiculoService.listar(),
          modeloService.listar(),
          marcaService.listar(),
        ]);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        setMarcas(listaMarcas);

        if (id) {
          const dados = await manutencaoService.buscarPorId(id);
          setForm(dados);
          setValorTexto(String(dados.valor));
        }
      } catch {
        setErroGeral("Não foi possível carregar os dados da manutenção.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, [id]);

  const opcoesVeiculos = veiculos.map((v) => {
    const mod = modelos.find((m) => m.id === v.modeloId);
    const mar = mod ? marcas.find((ma) => ma.id === mod.marcaId) : undefined;
    return {
      value: v.id ?? "",
      label: `${v.placa} — ${mar?.nome ?? ""} ${mod?.nome ?? ""}`.trim(),
    };
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const novosErros: ErrosManutencao = {};
    const valorNumerico = Number(valorTexto);

    if (!form.veiculoId) {
      novosErros.veiculoId = "Selecione o veículo.";
    }
    if (!form.data) {
      novosErros.data = "Informe a data da manutenção.";
    }
    if (form.descricao.trim().length < 5) {
      novosErros.descricao = "Descreva o serviço realizado (mínimo 5 caracteres).";
    }
    if (!valorTexto || Number.isNaN(valorNumerico) || valorNumerico <= 0) {
      novosErros.valor = "Informe um valor maior que zero.";
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setErros({});
    setErroGeral("");
    setSalvando(true);

    try {
      const payload: Manutencao = {
        veiculoId: form.veiculoId,
        data: form.data,
        descricao: form.descricao.trim(),
        valor: Number(valorNumerico.toFixed(2)),
        emAndamento: Boolean(form.emAndamento),
      };

      if (modoEdicao && id) {
        await manutencaoService.atualizar(id, payload);
      } else {
        await manutencaoService.criar(payload);
      }
      navigate("/manutencoes");
    } catch {
      setErroGeral("Erro ao salvar o registro de manutenção.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">
            {modoEdicao ? "Editar Manutenção" : "Registrar Manutenção"}
          </h1>
          <p className="text-secondary small mb-0">
            Manutenções marcadas como &quot;Em andamento&quot; sinalizam o veículo como indisponível na frota.
          </p>
        </div>
        <Button
          label="Voltar"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate("/manutencoes")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      <div className="row">
        <div className="col-12 col-lg-8">
          <Card title="Dados da Manutenção">
            {carregando ? (
              <p className="text-secondary mb-0">Carregando dados...</p>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <Select
                  label="Veículo"
                  name="veiculoId"
                  value={form.veiculoId}
                  options={opcoesVeiculos}
                  onChange={(valor) => setForm((prev) => ({ ...prev, veiculoId: valor }))}
                  placeholder="Selecione o veículo..."
                  error={erros.veiculoId}
                  required
                />

                <div className="row">
                  <div className="col-md-4">
                    <Input
                      label="Data"
                      name="data"
                      type="date"
                      value={form.data}
                      onChange={(valor) => setForm((prev) => ({ ...prev, data: valor }))}
                      error={erros.data}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      label="Valor (R$)"
                      name="valor"
                      type="number"
                      step="0.01"
                      min="1"
                      value={valorTexto}
                      onChange={setValorTexto}
                      placeholder="Ex.: 650.00"
                      error={erros.valor}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <Select
                      label="Situação da Oficina"
                      name="emAndamento"
                      value={form.emAndamento ? "SIM" : "NAO"}
                      placeholder=""
                      options={[
                        { value: "NAO", label: "Concluída" },
                        { value: "SIM", label: "Em andamento" },
                      ]}
                      onChange={(valor) =>
                        setForm((prev) => ({ ...prev, emAndamento: valor === "SIM" }))
                      }
                    />
                  </div>
                </div>

                <TextArea
                  label="Descrição do Serviço"
                  name="descricao"
                  rows={4}
                  value={form.descricao}
                  onChange={(valor) => setForm((prev) => ({ ...prev, descricao: valor }))}
                  placeholder="Descreva os itens revisados, peças substituídas e observações técnicas."
                  error={erros.descricao}
                  required
                />

                <div className="d-flex gap-2 justify-content-end pt-2">
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate("/manutencoes")}
                  />
                  <Button
                    label={salvando ? "Salvando..." : "Salvar Manutenção"}
                    variant="primary"
                    type="submit"
                    disabled={salvando}
                  />
                </div>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
