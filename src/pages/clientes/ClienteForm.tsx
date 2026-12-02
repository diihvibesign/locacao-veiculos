import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { clienteInicial, normalizarDocumento, type Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";

interface ErrosCliente {
  nome?: string;
  cpf?: string;
  cnh?: string;
  validadeCnh?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
}

export function ClienteForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const modoEdicao = Boolean(id);

  const [form, setForm] = useState<Cliente>(clienteInicial);
  const [erros, setErros] = useState<ErrosCliente>({});
  const [erroGeral, setErroGeral] = useState<string>("");
  const [salvando, setSalvando] = useState<boolean>(false);
  const [carregando, setCarregando] = useState<boolean>(modoEdicao);

  useEffect(() => {
    if (!id) return;
    const carregar = async () => {
      try {
        const dados = await clienteService.buscarPorId(id);
        setForm(dados);
      } catch {
        setErroGeral("Não foi possível carregar os dados do cliente.");
      } finally {
        setCarregando(false);
      }
    };
    void carregar();
  }, [id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const novosErros: ErrosCliente = {};

    const cpfDigitos = normalizarDocumento(form.cpf);
    const cnhDigitos = normalizarDocumento(form.cnh);

    if (form.nome.trim().length < 3) {
      novosErros.nome = "Informe o nome completo do cliente.";
    }
    if (cpfDigitos.length !== 11) {
      novosErros.cpf = "Informe um CPF válido com 11 dígitos.";
    }
    if (cnhDigitos.length < 9) {
      novosErros.cnh = "Informe um número de CNH válido.";
    }
    if (!form.validadeCnh) {
      novosErros.validadeCnh = "Informe a data de validade da CNH.";
    }
    if (form.telefone.trim().length < 8) {
      novosErros.telefone = "Informe um telefone de contato.";
    }
    if (!form.email.includes("@")) {
      novosErros.email = "Informe um e-mail válido.";
    }
    if (form.endereco.trim().length < 5) {
      novosErros.endereco = "Informe o endereço completo.";
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setErros({});
    setErroGeral("");
    setSalvando(true);

    try {
      const existentes = await clienteService.listar();
      const cpfDuplicado = existentes.some(
        (c) => normalizarDocumento(c.cpf) === cpfDigitos && c.id !== id
      );
      const cnhDuplicada = existentes.some(
        (c) => normalizarDocumento(c.cnh) === cnhDigitos && c.id !== id
      );

      if (cpfDuplicado || cnhDuplicada) {
        setErros({
          cpf: cpfDuplicado ? "Já existe um cliente cadastrado com este CPF (RF06)." : undefined,
          cnh: cnhDuplicada ? "Já existe um cliente cadastrado com esta CNH (RF06)." : undefined,
        });
        setSalvando(false);
        return;
      }

      const payload: Cliente = {
        nome: form.nome.trim(),
        cpf: form.cpf.trim(),
        cnh: form.cnh.trim(),
        validadeCnh: form.validadeCnh,
        telefone: form.telefone.trim(),
        email: form.email.trim(),
        endereco: form.endereco.trim(),
      };

      if (modoEdicao && id) {
        await clienteService.atualizar(id, payload);
      } else {
        await clienteService.criar(payload);
      }
      navigate("/clientes");
    } catch {
      setErroGeral("Erro ao salvar os dados do cliente.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">{modoEdicao ? "Editar Cliente" : "Novo Cliente"}</h1>
          <p className="text-secondary small mb-0">
            CPF e CNH não podem se repetir entre clientes cadastrados (RF06).
          </p>
        </div>
        <Button
          label="Voltar"
          variant="outline-secondary"
          icon="bi-arrow-left"
          onClick={() => navigate("/clientes")}
        />
      </div>

      {erroGeral ? (
        <Alert type="danger" message={erroGeral} onClose={() => setErroGeral("")} />
      ) : null}

      <div className="row">
        <div className="col-12 col-lg-9">
          <Card title="Dados Pessoais e Habilitação">
            {carregando ? (
              <p className="text-secondary mb-0">Carregando dados...</p>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                <Input
                  label="Nome Completo"
                  name="nome"
                  value={form.nome}
                  onChange={(valor) => setForm((prev) => ({ ...prev, nome: valor }))}
                  placeholder="Ex.: Mariana Costa Oliveira"
                  error={erros.nome}
                  required
                />

                <div className="row">
                  <div className="col-md-4">
                    <Input
                      label="CPF"
                      name="cpf"
                      value={form.cpf}
                      onChange={(valor) => setForm((prev) => ({ ...prev, cpf: valor }))}
                      placeholder="000.000.000-00"
                      error={erros.cpf}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      label="Número da CNH"
                      name="cnh"
                      value={form.cnh}
                      onChange={(valor) => setForm((prev) => ({ ...prev, cnh: valor }))}
                      placeholder="00000000000"
                      error={erros.cnh}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <Input
                      label="Validade da CNH"
                      name="validadeCnh"
                      type="date"
                      value={form.validadeCnh}
                      onChange={(valor) => setForm((prev) => ({ ...prev, validadeCnh: valor }))}
                      error={erros.validadeCnh}
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-5">
                    <Input
                      label="Telefone"
                      name="telefone"
                      type="tel"
                      value={form.telefone}
                      onChange={(valor) => setForm((prev) => ({ ...prev, telefone: valor }))}
                      placeholder="(11) 99999-0000"
                      error={erros.telefone}
                      required
                    />
                  </div>
                  <div className="col-md-7">
                    <Input
                      label="E-mail"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={(valor) => setForm((prev) => ({ ...prev, email: valor }))}
                      placeholder="cliente@email.com"
                      error={erros.email}
                      required
                    />
                  </div>
                </div>

                <Input
                  label="Endereço"
                  name="endereco"
                  value={form.endereco}
                  onChange={(valor) => setForm((prev) => ({ ...prev, endereco: valor }))}
                  placeholder="Logradouro, número, bairro e cidade/UF"
                  error={erros.endereco}
                  required
                />

                <div className="d-flex gap-2 justify-content-end pt-2">
                  <Button
                    label="Cancelar"
                    variant="outline-secondary"
                    onClick={() => navigate("/clientes")}
                  />
                  <Button
                    label={salvando ? "Salvando..." : "Salvar Cliente"}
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
