import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { categoriaInicial, type Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";

interface ErrosCategoria {
  nome?: string;
  valorLocacao?: string;
}

export function CategoriaForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicao = Boolean(id);

  const [form, setForm] = useState<Categoria>(categoriaInicial);
  const [valorTexto, setValorTexto] = useState<string>("");
  const [erros, setErros] = useState<ErrosCategoria>({});
  const [erroGeral, setErroGeral] = useState<string>("");
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(modoEdicao);

  useEffect(() => {
    if (!id) return;
    const carregar = async () => {
      try {
        const dados = await categoriaService.buscarPorId(id);
        setForm(dados);
        setValorTexto(String(dados.valorLocacao));
      } catch {
        setErroGeral("Não foi possível carregar os dados da categoria.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, [id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const novosErros: ErrosCategoria = {};
    const nomeLimpo = form.nome.trim();
    const valorNumerico = Number(valorTexto);

    if (nomeLimpo.length < 2) {
      novosErros.nome = "Informe o nome da categoria (mínimo 2 caracteres).";
    }
    if (!valorTexto || Number.isNaN(valorNumerico) || valorNumerico <= 0) {
      novosErros.valorLocacao = "Informe um valor de diária maior que zero.";
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setErros({});
    setErroGeral("");
    setSalvando(true);

    try {
      const payload: Categoria = {
        nome: nomeLimpo,
        valorLocacao: Number(valorNumerico.toFixed(2)),
      };
      if (modoEdicao && id) {
        await categoriaService.atualizar(id, payload);
      } else {
        await categoriaService.criar(payload);
      }
      navigate("/categorias");
    } catch {
      setErroGeral("Erro ao salvar a categoria.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">
            {modoEdicao ? "Editar Categoria" : "Nova Categoria"}
          </h1>
          <p className="text-secondary small mb-0">
            Informe o nome da categoria e o valor padrão da diária de locação.
          </p>
        </div>
        <Button
          label="Voltar"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate("/categorias")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      <div className="row">
        <div className="col-12 col-lg-7">
          <Card title="Dados da Categoria">
            {carregando ? (
              <p className="text-secondary mb-0">Carregando categoria...</p>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <Input
                  label="Nome da Categoria"
                  name="nome"
                  value={form.nome}
                  onChange={(valor) => setForm((prev) => ({ ...prev, nome: valor }))}
                  placeholder="Ex.: Econômico, Intermediário, SUV, Executivo"
                  error={erros.nome}
                  required
                />

                <Input
                  label="Valor da Diária (R$)"
                  name="valorLocacao"
                  type="number"
                  step="0.01"
                  min="1"
                  value={valorTexto}
                  onChange={setValorTexto}
                  placeholder="Ex.: 150.00"
                  error={erros.valorLocacao}
                  required
                />

                <div className="d-flex gap-2 justify-content-end pt-2">
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate("/categorias")}
                  />
                  <Button
                    label={salvando ? "Salvando..." : "Salvar Categoria"}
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
