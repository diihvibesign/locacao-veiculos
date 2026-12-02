import { Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { CategoriaForm } from "./pages/categorias/CategoriaForm";
import { CategoriaList } from "./pages/categorias/CategoriaList";
import { ClienteForm } from "./pages/clientes/ClienteForm";
import { ClienteList } from "./pages/clientes/ClienteList";
import { DevolucaoForm } from "./pages/locacoes/DevolucaoForm";
import { LocacaoDetalhe } from "./pages/locacoes/LocacaoDetalhe";
import { LocacaoForm } from "./pages/locacoes/LocacaoForm";
import { LocacaoList } from "./pages/locacoes/LocacaoList";
import { ManutencaoForm } from "./pages/manutencoes/ManutencaoForm";
import { ManutencaoList } from "./pages/manutencoes/ManutencaoList";
import { MarcaForm } from "./pages/marcas/MarcaForm";
import { MarcaList } from "./pages/marcas/MarcaList";
import { ModeloForm } from "./pages/modelos/ModeloForm";
import { ModeloList } from "./pages/modelos/ModeloList";
import { VeiculoForm } from "./pages/veiculos/VeiculoForm";
import { VeiculoList } from "./pages/veiculos/VeiculoList";

export default function App() {
  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar />
      <main className="flex-grow-1 pb-5">
        <Routes>
          <Route path="/" element={<Home />} />

          {/* RF01 - Marcas */}
          <Route path="/marcas" element={<MarcaList />} />
          <Route path="/marcas/nova" element={<MarcaForm />} />
          <Route path="/marcas/editar/:id" element={<MarcaForm />} />

          {/* RF02 - Categorias */}
          <Route path="/categorias" element={<CategoriaList />} />
          <Route path="/categorias/nova" element={<CategoriaForm />} />
          <Route path="/categorias/editar/:id" element={<CategoriaForm />} />

          {/* RF03 - Modelos */}
          <Route path="/modelos" element={<ModeloList />} />
          <Route path="/modelos/novo" element={<ModeloForm />} />
          <Route path="/modelos/editar/:id" element={<ModeloForm />} />

          {/* RF04 & RF16 - Veículos */}
          <Route path="/veiculos" element={<VeiculoList />} />
          <Route path="/veiculos/novo" element={<VeiculoForm />} />
          <Route path="/veiculos/editar/:id" element={<VeiculoForm />} />

          {/* RF05 - Manutenções */}
          <Route path="/manutencoes" element={<ManutencaoList />} />
          <Route path="/manutencoes/nova" element={<ManutencaoForm />} />
          <Route path="/manutencoes/editar/:id" element={<ManutencaoForm />} />

          {/* RF06 - Clientes */}
          <Route path="/clientes" element={<ClienteList />} />
          <Route path="/clientes/novo" element={<ClienteForm />} />
          <Route path="/clientes/editar/:id" element={<ClienteForm />} />

          {/* RF07-RF15 - Locações, Devolução, Detalhes */}
          <Route path="/locacoes" element={<LocacaoList />} />
          <Route path="/locacoes/nova" element={<LocacaoForm />} />
          <Route path="/locacoes/:id" element={<LocacaoDetalhe />} />
          <Route path="/locacoes/:id/devolucao" element={<DevolucaoForm />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
