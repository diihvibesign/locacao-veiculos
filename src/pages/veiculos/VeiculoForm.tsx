import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { veiculoInicial, type Veiculo } from "../../models/Veiculo";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface ErrosVeiculo {
  placa?: string;
  chassi?: string;
  anoFabricacao?: string;
  cor?: string;
  kmRodado?: string;
  modeloId?: string;
}

export function VeiculoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicao = Boolean(id);

  const [form, setForm] = useState<Veiculo>(veiculoInicial);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [erros, setErros] = useState<ErrosVeiculo>({});
  const [erroGeral, setErroGeral] = useState<string>("");
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(true);

  useEffect(() => {
    const carregar = async () => {
      try {
        const [listaModelos, listaMarcas] = await Promise.all([
          modeloService.listar(),
          marcaService.listar(),
        ]);
        setModelos(listaModelos);
        setMarcas(listaMarcas);

        if (id) {
          const dados = await veiculoService.buscarPorId(id);
          setForm(dados);
        }
      } catch {
        setErroGeral("Não foi possível carregar os dados para o formulário de veículo.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, [id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const novosErros: ErrosVeiculo = {};
    const placaNormalizada = form.placa.trim().toUpperCase();
    const chassiNormalizado = form.chassi.trim().toUpperCase();
    const corLimpa = form.cor.trim();
    const anoMax = new Date().getFullYear() + 1;

    if (placaNormalizada.length < 7) {
      novosErros.placa = "Informe uma placa válida (ex.: ABC1D23).";
    }
    if (chassiNormalizado.length < 10) {
      novosErros.chassi = "Informe o número do chassi (mínimo 10 caracteres).";
    }
    if (!form.anoFabricacao || form.anoFabricacao < 1980 || form.anoFabricacao > anoMax) {
      novosErros.anoFabricacao = `Informe um ano válido entre 1980 e ${anoMax}.`;
    }
    if (corLimpa.length < 2) {
      novosErros.cor = "Informe a cor do veículo.";
    }
    if (Number.isNaN(form.kmRodado) || form.kmRodado < 0) {
      novosErros.kmRodado = "A quilometragem não pode ser negativa.";
    }
    if (!form.modeloId) {
      novosErros.modeloId = "Selecione o modelo do veículo.";
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setSalvando(true);
    setErros({});
    setErroGeral("");

    try {
      const existentes = await veiculoService.listar();
      const placaDuplicada = existentes.some(
        (v) => v.placa.trim().toUpperCase() === placaNormalizada && v.id !== id
      );
      const chassiDuplicado = existentes.some(
        (v) => v.chassi.trim().toUpperCase() === chassiNormalizado && v.id !== id
      );

      if (placaDuplicada || chassiDuplicado) {
        setErros({
          placa: placaDuplicada ? "Já existe um veículo cadastrado com esta placa (RF04)." : undefined,
          chassi: chassiDuplicado
            ? "Já existe um veículo cadastrado com este chassi (RF04)."
            : undefined,
        });
        setSalvando(false);
        return;
      }

      const payload: Veiculo = {
        placa: placaNormalizada,
        chassi: chassiNormalizado,
        anoFabricacao: Number(form.anoFabricacao),
        cor: corLimpa,
        kmRodado: Number(form.kmRodado),
        modeloId: form.modeloId,
      };

      if (modoEdicao && id) {
        await veiculoService.atualizar(id, payload);
      } else {
        await veiculoService.criar(payload);
      }
      navigate("/veiculos");
    } catch {
      setErroGeral("Erro ao salvar o veículo.");
    } finally {
      setSalvando(false);
    }
  };

  const opcoesModelo = modelos.map((m) => {
    const marca = marcas.find((ma) => ma.id === m.marcaId);
    return {
      value: m.id ?? "",
      label: `${marca?.nome ?? ""} ${m.nome} (${m.ano})`.trim(),
    };
  });

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">{modoEdicao ? "Editar Veículo" : "Novo Veículo"}</h1>
          <p className="text-secondary small mb-0">
            Placa e chassi são identificadores únicos na frota (RF04).
          </p>
        </div>
        <Button
          label="Voltar"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate("/veiculos")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      <div className="row">
        <div className="col-12 col-lg-8">
          <Card title="Dados do Veículo">
            {carregando ? (
              <p className="text-secondary mb-0">Carregando dados...</p>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <Select
                  label="Modelo"
                  name="modeloId"
                  value={form.modeloId}
                  options={opcoesModelo}
                  onChange={(valor) => setForm((prev) => ({ ...prev, modeloId: valor }))}
                  placeholder="Selecione o modelo..."
                  error={erros.modeloId}
                  required
                />

                <div className="row">
                  <div className="col-md-5">
                    <Input
                      label="Placa"
                      name="placa"
                      value={form.placa}
                      onChange={(valor) => setForm((prev) => ({ ...prev, placa: valor }))}
                      placeholder="Ex.: ABC1D23"
                      error={erros.placa}
                      required
                    />
                  </div>
                  <div className="col-md-7">
                    <Input
                      label="Chassi"
                      name="chassi"
                      value={form.chassi}
                      onChange={(valor) => setForm((prev) => ({ ...prev, chassi: valor }))}
                      placeholder="Ex.: 9BWZZZ377VT004251"
                      error={erros.chassi}
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-4">
                    <Input
                      label="Ano de Fabricação"
                      name="anoFabricacao"
                      type="number"
                      min={1980}
                      max={new Date().getFullYear() + 1}
                      value={form.anoFabricacao}
                      onChange={(valor) =>
                        setForm((prev) => ({ ...prev, anoFabricacao: Number(valor) || 0 }))
                      }
                      error={erros.anoFabricacao}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      label="Cor"
                      name="cor"
                      value={form.cor}
                      onChange={(valor) => setForm((prev) => ({ ...prev, cor: valor }))}
                      placeholder="Ex.: Prata, Branco, Preto"
                      error={erros.cor}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      label="Quilometragem Atual (km)"
                      name="kmRodado"
                      type="number"
                      min={0}
                      value={form.kmRodado}
                      onChange={(valor) =>
                        setForm((prev) => ({ ...prev, kmRodado: Number(valor) || 0 }))
                      }
                      error={erros.kmRodado}
                      required
                    />
                  </div>
                </div>

                <div className="d-flex gap-2 justify-content-end pt-2">
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate("/veiculos")}
                  />
                  <Button
                    label={salvando ? "Salvando..." : "Salvar Veículo"}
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
