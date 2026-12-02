import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Table, type TableColumn } from "../components/Table";
import { formatarMoeda } from "../models/Categoria";
import type { Cliente } from "../models/Cliente";
import { formatarDataHora, type Locacao } from "../models/Locacao";
import type { Manutencao } from "../models/Manutencao";
import type { Marca } from "../models/Marca";
import type { Modelo } from "../models/Modelo";
import type { Veiculo } from "../models/Veiculo";
import { clienteService } from "../service/clienteService";
import { locacaoService } from "../service/locacaoService";
import { manutencaoService } from "../service/manutencaoService";
import { marcaService } from "../service/marcaService";
import { modeloService } from "../service/modeloService";
import { veiculoService } from "../service/veiculoService";

interface AtalhoModulo {
  titulo: string;
  descricao: string;
  rota: string;
  cta: string;
}

const ATALHOS: AtalhoModulo[] = [
  {
    titulo: "Veículos da Frota",
    descricao: "Situação em tempo real (disponível, locado ou em manutenção) e hodômetro.",
    rota: "/veiculos",
    cta: "Abrir Frota",
  },
  {
    titulo: "Clientes e CNH",
    descricao: "Cadastro de locatários com CPF/CNH únicos e validação de vencimento.",
    rota: "/clientes",
    cta: "Gerenciar Clientes",
  },
  {
    titulo: "Manutenções",
    descricao: "Histórico preventivo e corretivo por veículo com controle de oficina.",
    rota: "/manutencoes",
    cta: "Ver Manutenções",
  },
  {
    titulo: "Modelos, Marcas e Categorias",
    descricao: "Tabela de diárias por categoria e catálogo de modelos da locadora.",
    rota: "/modelos",
    cta: "Configurar Catálogo",
  },
];

export function Home() {
  const navigate = useNavigate();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erro, setErro] = useState<string>("");

  useEffect(() => {
    const carregarPainel = async () => {
      try {
        const [
          listaVeiculos,
          listaModelos,
          listaMarcas,
          listaClientes,
          listaLocacoes,
          listaManutencoes,
        ] = await Promise.all([
          veiculoService.listar(),
          modeloService.listar(),
          marcaService.listar(),
          clienteService.listar(),
          locacaoService.listar(),
          manutencaoService.listar(),
        ]);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setClientes(listaClientes);
        setLocacoes(listaLocacoes);
        setManutencoes(listaManutencoes);
      } catch {
        setErro("Não foi possível carregar os indicadores do sistema.");
      } finally {
        setLoading(false);
      }
    };
    void carregarPainel();
  }, []);

  const locacoesAbertas = locacoes.filter((l) => l.status === "ABERTA");
  const veiculosEmManutencao = veiculos.filter((v) =>
    manutencoes.some((m) => m.veiculoId === v.id && Boolean(m.emAndamento))
  ).length;
  const veiculosDisponiveis = veiculos.filter((v) => {
    const locado = locacoesAbertas.some((l) => l.veiculoId === v.id);
    const emManutencao = manutencoes.some((m) => m.veiculoId === v.id && Boolean(m.emAndamento));
    return !locado && !emManutencao;
  }).length;
  const receitaFinalizada = locacoes
    .filter((l) => l.status === "FINALIZADA")
    .reduce((acc, item) => acc + item.valorTotal, 0);

  const nomeCliente = (clienteId: string): string =>
    clientes.find((c) => c.id === clienteId)?.nome ?? "—";

  const descreverVeiculo = (veiculoId: string): string => {
    const v = veiculos.find((item) => item.id === veiculoId);
    if (!v) return "—";
    const mod = modelos.find((m) => m.id === v.modeloId);
    const mar = mod ? marcas.find((ma) => ma.id === mod.marcaId) : undefined;
    return `${v.placa} · ${mar?.nome ?? ""} ${mod?.nome ?? ""}`.trim();
  };

  const colunasAbertas: TableColumn<Locacao>[] = [
    {
      header: "Código",
      render: (l) => <span className="ag-mono text-secondary">#{l.id}</span>,
    },
    {
      header: "Cliente",
      render: (l) => <span className="fw-medium">{nomeCliente(l.clienteId)}</span>,
    },
    {
      header: "Veículo",
      render: (l) => descreverVeiculo(l.veiculoId),
    },
    {
      header: "Devolução Prevista",
      render: (l) => <span className="ag-tabular">{formatarDataHora(l.dataDevolucaoPrevista)}</span>,
    },
    {
      header: "Valor Previsto",
      align: "end",
      render: (l) => <span className="ag-mono fw-semibold">{formatarMoeda(l.valorTotal)}</span>,
    },
  ];

  return (
    <div className="container-xl py-4">
      <div className="ag-page-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h3 fw-bold mb-1">Painel Operacional da Locadora</h1>
          <p className="text-secondary small mb-0">
            Controle centralizado da frota, clientes e ciclo completo de locações.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button
            label="Ver Locações"
            variant="outline-secondary"
            onClick={() => navigate("/locacoes")}
          />
          <Button
            label="Nova Locação"
            variant="primary"
            icon="bi-plus-lg"
            onClick={() => navigate("/locacoes/nova")}
          />
        </div>
      </div>

      {erro ? <Alert type="danger" message={erro} onClose={() => setErro("")} /> : null}

      {/* Indicadores principais */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="ag-card p-3 h-100">
            <div className="ag-kpi-label mb-1">Veículos Disponíveis</div>
            <div className="ag-kpi-value">{loading ? "—" : veiculosDisponiveis}</div>
            <div className="small text-secondary mt-1">
              de {veiculos.length} na frota · {veiculosEmManutencao} em oficina
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="ag-card p-3 h-100">
            <div className="ag-kpi-label mb-1">Locações em Aberto</div>
            <div className="ag-kpi-value">{loading ? "—" : locacoesAbertas.length}</div>
            <div className="small text-secondary mt-1">
              {locacoes.length} contrato(s) no histórico
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="ag-card p-3 h-100">
            <div className="ag-kpi-label mb-1">Clientes Cadastrados</div>
            <div className="ag-kpi-value">{loading ? "—" : clientes.length}</div>
            <div className="small text-secondary mt-1">Com validação ativa de CNH</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="ag-card p-3 h-100">
            <div className="ag-kpi-label mb-1">Receita Finalizada</div>
            <div className="ag-kpi-value">
              {loading ? "—" : formatarMoeda(receitaFinalizada)}
            </div>
            <div className="small text-secondary mt-1">Locações concluídas e faturáveis</div>
          </div>
        </div>
      </div>

      {/* Locações em Aberto */}
      <Card
        title="Locações em Aberto"
        subtitle="Contratos atualmente em circulação aguardando devolução"
        headerAction={
          <Button
            label="Todas as Locações"
            variant="outline-secondary"
            size="sm"
            onClick={() => navigate("/locacoes")}
          />
        }
        className="mb-4"
        bodyClassName="p-0"
      >
        <Table<Locacao>
          columns={colunasAbertas}
          data={locacoesAbertas}
          getRowKey={(l) => l.id ?? l.dataRetirada}
          loading={loading}
          emptyMessage="Nenhuma locação em aberto no momento."
          extraActions={(l) => (
            <>
              <Button
                label="Detalhes"
                variant="outline-primary"
                size="sm"
                onClick={() => navigate(`/locacoes/${l.id}`)}
              />
              <Button
                label="Devolver"
                variant="success"
                size="sm"
                onClick={() => navigate(`/locacoes/${l.id}/devolucao`)}
              />
            </>
          )}
        />
      </Card>

      {/* Acesso rápido aos módulos */}
      <div className="row g-3">
        {ATALHOS.map((item) => (
          <div key={item.rota} className="col-12 col-md-6 col-xl-3">
            <div className="ag-card p-3 h-100 d-flex flex-column justify-content-between">
              <div>
                <h2 className="h6 fw-semibold mb-1">{item.titulo}</h2>
                <p className="small text-secondary mb-3">{item.descricao}</p>
              </div>
              <div>
                <Button
                  label={item.cta}
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => navigate(item.rota)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
