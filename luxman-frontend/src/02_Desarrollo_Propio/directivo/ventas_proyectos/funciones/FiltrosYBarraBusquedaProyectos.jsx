// Pestañas de proyectos activos/papelera, filtros por estado y barra de búsqueda por texto/fecha.
import { FileCheck2, Trash2, Search, X } from "lucide-react";
import { FILTROS_ESTADO_PROYECTO } from "../parametros/parametrosVentasProyectos";

export default function FiltrosYBarraBusquedaProyectos({
  pestanaVista,
  setPestanaVista,
  totalActivos,
  totalPapelera,
  filtroEstado,
  setFiltroEstado,
  busquedaTexto,
  setBusquedaTexto,
  modoFechaFiltro,
  setModoFechaFiltro,
  fechaFiltro,
  setFechaFiltro,
  hayFiltrosBusquedaActivos,
  limpiarFiltrosBusqueda,
  totalFiltrados,
}) {
  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <ul className="nav nav-tabs border-bottom-0">
          <li className="nav-item">
            <button
              type="button"
              onClick={() => setPestanaVista("activos")}
              className={`nav-link d-inline-flex align-items-center gap-2 fw-semibold ${
                pestanaVista === "activos" ? "active text-primary" : "text-secondary"
              }`}
            >
              <FileCheck2 size={15} />
              <span>Proyectos Activos</span>
              <span className="badge text-bg-light border text-dark">{totalActivos}</span>
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              onClick={() => setPestanaVista("papelera")}
              className={`nav-link d-inline-flex align-items-center gap-2 fw-semibold ${
                pestanaVista === "papelera" ? "active text-danger" : "text-secondary"
              }`}
            >
              <Trash2 size={15} />
              <span>Papelera</span>
              <span className="badge text-bg-light border text-dark">{totalPapelera}</span>
            </button>
          </li>
        </ul>

        {pestanaVista === "activos" && (
          <div className="btn-group btn-group-sm flex-wrap" role="group" aria-label="Filtro por estado de proyecto">
            {FILTROS_ESTADO_PROYECTO.map(([valor, etq]) => (
              <button
                key={valor}
                type="button"
                onClick={() => setFiltroEstado(valor)}
                className={`btn ${filtroEstado === valor ? "btn-dark" : "btn-outline-dark"}`}
              >
                {etq}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card shadow-sm border-0 mb-3">
        <div className="card-body py-2 px-3">
          <div className="row g-2 align-items-center">
            <div className="col-lg-6 col-md-12">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-light border-end-0 text-secondary">
                  <Search size={15} />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Buscar por equipo (ej. tanque, marmita), folio o cliente..."
                  value={busquedaTexto}
                  onChange={(e) => setBusquedaTexto(e.target.value)}
                  aria-label="Buscar proyectos por equipo, folio, cliente o sector"
                />
              </div>
            </div>

            <div className="col-lg-4 col-sm-8">
              <div className="input-group input-group-sm">
                <select
                  className="form-select bg-light text-secondary fw-semibold"
                  style={{ maxWidth: "112px" }}
                  value={modoFechaFiltro}
                  onChange={(e) => setModoFechaFiltro(e.target.value)}
                  aria-label="Modo de filtro por fecha"
                >
                  <option value="exacta">Fecha:</option>
                  <option value="desde">Desde:</option>
                </select>
                <input
                  type="date"
                  className="form-control"
                  value={fechaFiltro}
                  onChange={(e) => setFechaFiltro(e.target.value)}
                  aria-label="Filtrar por fecha de creación"
                />
              </div>
            </div>

            <div className="col-lg-2 col-sm-4 d-flex justify-content-sm-end align-items-center gap-2">
              {hayFiltrosBusquedaActivos ? (
                <button
                  type="button"
                  onClick={limpiarFiltrosBusqueda}
                  className="btn btn-outline-secondary btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-1"
                >
                  <X size={14} />
                  <span>Limpiar filtros</span>
                </button>
              ) : (
                <span className="small text-secondary ms-auto d-none d-lg-inline">
                  {totalFiltrados} {totalFiltrados === 1 ? "proyecto" : "proyectos"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
