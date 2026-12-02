import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { formatarMoeda, type Categoria } from "../../models/Categoria";
import type { Marca } from "../../models/Marca";
import { modeloInicial, type Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";

interface ErrosModelo {
  nome?: string;
  ano?: string;
  marcaId?: string;
  categoriaId?: string;
}

export function ModeloForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicao = Boolean(id);

  const [form, setForm] = useState<Modelo>(modeloInicial);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erros, setErros] = useState<ErrosModelo>({});
  const [erroGeral, setErroGeral] = useState<string>("");
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(true);

  useEffect(() => {
    const carregar = async () => {
      try {
        const [listaMarcas, listaCategorias] = await Promise.all([
          marcaService.listar(),
          categoriaService.listar(),
        ]);
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);

        if (id) {
          const dados = await modeloService.buscarPorId(id);
          setForm(dados);
        }
      } catch {
        setErroGeral("Não foi possível carregar os dados para o formulário de modelo.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, [id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const novosErros: ErrosModelo = {};
    const nomeLimpo = form.nome.trim();
    const anoAtual = new Date().getFullYear() + 1;

    if (nomeLimpo.length < 2) {
      novosErros.nome = "Informe o nome do modelo.";
    }
    if (!form.ano || form.ano < 1980 || form.ano > anoAtual) {
      novosErros.ano = `Informe um ano válido entre 1980 e ${anoAtual}.`;
    }
    if (!form.marcaId) {
      novosErros.marcaId = "Selecione a marca do modelo.";
    }
    if (!form.categoriaId) {
      novosErros.categoriaId = "Selecione a categoria do modelo.";
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setErros({});
    setErroGeral("");
    setSalvando(true);

    try {
      const payload: Modelo = {
        nome: nomeLimpo,
        ano: Number(form.ano),
        marcaId: form.marcaId,
        categoriaId: form.categoriaId,
      };
      if (modoEdicao && id) {
        await modeloService.atualizar(id, payload);
      } else {
        await modeloService.criar(payload);
      }
      navigate("/modelos");
    } catch {
      setErroGeral("Erro ao salvar o modelo.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">{modoEdicao ? "Editar Modelo" : "Novo Modelo"}</h1>
          <p className="text-secondary small mb-0">
            Associe o modelo a uma marca e a uma categoria de locação (RF03).
          </p>
        </div>
        <Button
          label="Voltar"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate("/modelos")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      <div className="row">
        <div className="col-12 col-lg-8">
          <Card title="Dados do Modelo">
            {carregando ? (
              <p className="text-secondary mb-0">Carregando dados...</p>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <div className="row">
                  <div className="col-md-8">
                    <Input
                      label="Nome do Modelo"
                      name="nome"
                      value={form.nome}
                      onChange={(valor) => setForm((prev) => ({ ...prev, nome: valor }))}
                      placeholder="Ex.: Polo Track, Corolla XEi, Compass Longitude"
                      error={erros.nome}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      label="Ano do Modelo"
                      name="ano"
                      type="number"
                      min={1980}
                      max={new Date().getFullYear() + 1}
                      value={form.ano}
                      onChange={(valor) =>
                        setForm((prev) => ({ ...prev, ano: Number(valor) || 0 }))
                      }
                      error={erros.ano}
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <Select
                      label="Marca"
                      name="marcaId"
                      value={form.marcaId}
                      options={marcas.map((m) => ({
                        value: m.id ?? "",
                        label: m.nome,
                      }))}
                      onChange={(valor) => setForm((prev) => ({ ...prev, marcaId: valor }))}
                      placeholder="Selecione a marca..."
                      error={erros.marcaId}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <Select
                      label="Categoria"
                      name="categoriaId"
                      value={form.categoriaId}
                      options={categorias.map((c) => ({
                        value: c.id ?? "",
                        label: `${c.nome} — ${formatarMoeda(c.valorLocacao)}/dia`,
                      }))}
                      onChange={(valor) => setForm((prev) => ({ ...prev, categoriaId: valor }))}
                      placeholder="Selecione a categoria..."
                      error={erros.categoriaId}
                      required
                    />
                  </div>
                </div>

                <div className="d-flex gap-2 justify-content-end pt-2">
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate("/modelos")}
                  />
                  <Button
                    label={salvando ? "Salvando..." : "Salvar Modelo"}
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
