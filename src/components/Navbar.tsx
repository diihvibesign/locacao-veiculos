import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Button } from "./Button";

export interface NavbarProps {
  brandName?: string;
}

const ROTAS_FROTA = ["/veiculos", "/modelos", "/marcas", "/categorias", "/manutencoes"];

export function Navbar({ brandName = "AutoGest Locadora" }: NavbarProps) {
  const [menuAberto, setMenuAberto] = useState<boolean>(false);
  const [frotaAberta, setFrotaAberta] = useState<boolean>(false);
  const location = useLocation();
  const navigate = useNavigate();

  const rotaFrotaAtiva = ROTAS_FROTA.some((rota) => location.pathname.startsWith(rota));

  const fecharMenus = () => {
    setMenuAberto(false);
    setFrotaAberta(false);
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark ag-navbar sticky-top py-2">
      <div className="container-xl">
        <Link
          className="navbar-brand fw-bold fs-6 text-white text-nowrap me-4"
          to="/"
          onClick={fecharMenus}
        >
          {brandName}
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          aria-controls="autogest-navbar"
          aria-expanded={menuAberto}
          aria-label="Alternar navegação"
          onClick={() => setMenuAberto((prev) => !prev)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          id="autogest-navbar"
          className={`collapse navbar-collapse ${menuAberto ? "show" : ""}`}
        >
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 align-items-lg-center gap-lg-1">
            <li className="nav-item">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link ${isActive ? "active fw-semibold" : ""}`}
                onClick={fecharMenus}
              >
                Início
              </NavLink>
            </li>

            <li className={`nav-item dropdown ${frotaAberta ? "show" : ""}`}>
              <button
                type="button"
                className={`nav-link dropdown-toggle bg-transparent border-0 ${
                  rotaFrotaAtiva ? "active fw-semibold" : ""
                }`}
                aria-expanded={frotaAberta}
                onClick={() => setFrotaAberta((prev) => !prev)}
              >
                Frota
              </button>
              <ul className={`dropdown-menu shadow-sm border-0 ${frotaAberta ? "show" : ""}`}>
                <li>
                  <NavLink className="dropdown-item" to="/veiculos" onClick={fecharMenus}>
                    Veículos
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/modelos" onClick={fecharMenus}>
                    Modelos
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/marcas" onClick={fecharMenus}>
                    Marcas
                  </NavLink>
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/categorias" onClick={fecharMenus}>
                    Categorias
                  </NavLink>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <NavLink className="dropdown-item" to="/manutencoes" onClick={fecharMenus}>
                    Manutenções
                  </NavLink>
                </li>
              </ul>
            </li>

            <li className="nav-item">
              <NavLink
                to="/clientes"
                className={({ isActive }) => `nav-link ${isActive ? "active fw-semibold" : ""}`}
                onClick={fecharMenus}
              >
                Clientes
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/locacoes"
                className={({ isActive }) => `nav-link ${isActive ? "active fw-semibold" : ""}`}
                onClick={fecharMenus}
              >
                Locações
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center pt-2 pt-lg-0">
            <Button
              label="Nova Locação"
              variant="primary"
              size="sm"
              icon="bi-plus-lg"
              onClick={() => {
                fecharMenus();
                navigate("/locacoes/nova");
              }}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}
