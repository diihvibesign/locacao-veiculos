import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, type AlertType } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Modal } from "../../components/Modal";
import { Table, type TableColumn } from "../../components/Table";
import { isCnhVencida, type Cliente } from "../../models/Cliente";
import { formatarData, type Locacao } from "../../models/Locacao";
import { clienteService } from "../../service/clienteService";
import { locacaoService } from "../../service/locacaoService";

interface FeedbackState {
  type: AlertType;
  message: string;
}

export function ClienteList() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [busca, setBusca] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [clienteParaExcluir, setClienteParaExcluir] = useState<Cliente | null>(null);
  const [excluindo, setExcluindo] = useState<boolean>(false);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [listaClientes, listaLocacoes] = await Promise.all([
        clienteService.listar(),
        locacaoService.listar(),
      ]);
      setClientes(listaClientes);
      setLocacoes(listaLocacoes);
    } catch {
      setFeedback({ type: "danger", message: "Não foi possível carregar os clientes." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregarDados();
  }, []);

  const clientesFiltrados = clientes.filter((c) => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return true;
    return (
      c.nome.toLowerCase().includes(termo) ||
      c.cpf.toLowerCase().includes(termo) ||
      c.cnh.toLowerCase().includes(termo)
    );
  });

  const confirmarExclusao = async () => {
    if (!clienteParaExcluir?.id) return;
    setExcluindo(true);
    try {
      const dependentes = locacoes.filter((l) => l.clienteId === clienteParaExcluir.id);
      if (dependentes.length > 0) {
        setFeedback({
          type: "warning",
          message: `Não é possível excluir o cliente "${clienteParaExcluir.nome}" pois existem ${dependentes.length} locação(ões) vinculada(s) (RN06).`,
        });
        setClienteParaExcluir(null);
        return;
      }

      await clienteService.excluir(clienteParaExcluir.id);
      setClientes((prev) => prev.filter((item) => item.id !== clienteParaExcluir.id));
      setFeedback({
        type: "success",
        message: `Cliente "${clienteParaExcluir.nome}" excluído com sucesso.`,
      });
    } catch {
      setFeedback({ type: "danger", message: "Erro ao excluir o cliente." });
    } finally {
      setExcluindo(false);
      setClienteParaExcluir(null);
    }
  };

  const columns: TableColumn<Cliente>[] = [
    {
      header: "Cliente",
      render: (c) => (
        <div>
          <div className="fw-medium">{c.nome}</div>
          <div className="small text-secondary">{c.email}</div>
        </div>
      ),
    },
    {
      header: "CPF",
      render: (c) => <span className="ag-mono">{c.cpf}</span>,
    },
    {
      header: "CNH / Validade",
      render: (c) => {
        const vencida = isCnhVencida(c.validadeCnh);
        return (
          <div>
            <div className="ag-mono">{c.cnh}</div>
            <div
              className={`small ${vencida ? "ag-status-vencida fw-semibold" : "text-secondary"}`}
            >
              Validade: {formatarData(c.validadeCnh)} {vencida ? "· CNH vencida" : ""}
            </div>
          </div>
        );
      },
    },
    {
      header: "Telefone",
      render: (c) => <span className="ag-mono text-secondary">{c.telefone}</span>,
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Clientes</h1>
          <p className="text-secondary small mb-0">
            Cadastro de locatários com controle de CPF, CNH única e validade da habilitação (RF06, RN03).
          </p>
        </div>
        <Button
          label="Novo Cliente"
          variant="primary"
          icon="bi-plus-lg"
          onClick={() => navigate("/clientes/novo")}
        />
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <div className="row mb-3">
        <div className="col-12 col-md-5">
          <Input
            label="Buscar Cliente"
            name="buscaCliente"
            value={busca}
            onChange={setBusca}
            placeholder="Digite nome, CPF ou CNH..."
            className="mb-0"
          />
        </div>
      </div>

      <Card
        title="Clientes Cadastrados"
        subtitle={`${clientesFiltrados.length} cliente(s) exibido(s)`}
        bodyClassName="p-0"
      >
        <Table<Cliente>
          columns={columns}
          data={clientesFiltrados}
          getRowKey={(c) => c.id ?? c.cpf}
          loading={loading}
          emptyMessage="Nenhum cliente encontrado."
          onEdit={(c) => navigate(`/clientes/editar/${c.id}`)}
          onDelete={(c) => setClienteParaExcluir(c)}
        />
      </Card>

      <Modal
        show={Boolean(clienteParaExcluir)}
        title="Confirmar Exclusão de Cliente"
        message={
          clienteParaExcluir
            ? `Deseja realmente excluir o cliente "${clienteParaExcluir.nome}"?`
            : ""
        }
        confirmLabel="Excluir Cliente"
        loading={excluindo}
        onClose={() => setClienteParaExcluir(null)}
        onConfirm={() => void confirmarExclusao()}
      />
    </div>
  );
}
