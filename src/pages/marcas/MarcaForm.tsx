import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { marcaInicial, type Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";

export function MarcaForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicao = Boolean(id);

  const [form, setForm] = useState<Marca>(marcaInicial);
  const [erroNome, setErroNome] = useState<string>("");
  const [erroGeral, setErroGeral] = useState<string>("");
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(modoEdicao);

  useEffect(() => {
    if (!id) return;
    const carregar = async () => {
      try {
        const dados = await marcaService.buscarPorId(id);
        setForm(dados);
      } catch {
        setErroGeral("Não foi possível carregar os dados da marca.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, [id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErroNome("");
    setErroGeral("");

    const nomeLimpo = form.nome.trim();
    if (nomeLimpo.length < 2) {
      setErroNome("Informe o nome da marca com pelo menos 2 caracteres.");
      return;
    }

    setSalvando(true);
    try {
      const existentes = await marcaService.listar();
      const duplicada = existentes.find(
        (m) => m.nome.trim().toLowerCase() === nomeLimpo.toLowerCase() && m.id !== id
      );
      if (duplicada) {
        setErroNome("Já existe uma marca cadastrada com este nome.");
        setSalvando(false);
        return;
      }

      if (modoEdicao && id) {
        await marcaService.atualizar(id, { ...form, nome: nomeLimpo });
      } else {
        await marcaService.criar({ nome: nomeLimpo });
      }
      navigate("/marcas");
    } catch {
      setErroGeral("Ocorreu um erro ao salvar a marca.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">{modoEdicao ? "Editar Marca" : "Nova Marca"}</h1>
          <p className="text-secondary small mb-0">
            Preencha os dados do fabricante para disponibilizá-lo no cadastro de modelos.
          </p>
        </div>
        <Button
          label="Voltar"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate("/marcas")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      <div className="row">
        <div className="col-12 col-lg-7">
          <Card title="Dados da Marca">
            {carregando ? (
              <p className="text-secondary mb-0">Carregando marca...</p>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <Input
                  label="Nome da Marca"
                  name="nome"
                  value={form.nome}
                  onChange={(valor) => setForm((prev) => ({ ...prev, nome: valor }))}
                  placeholder="Ex.: Volkswagen, Toyota, Fiat"
                  error={erroNome}
                  required
                />

                <div className="d-flex gap-2 justify-content-end pt-2">
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate("/marcas")}
                  />
                  <Button
                    label={salvando ? "Salvando..." : "Salvar Marca"}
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
