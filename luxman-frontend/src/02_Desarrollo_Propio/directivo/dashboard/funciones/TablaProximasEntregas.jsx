// Tabla de próximas entregas comprometidas con filtro rápido de fecha límite.
import { Calendar } from "lucide-react";
import { RANGOS_RAPIDOS_DIAS } from "../parametros/parametrosDashboard";
import {
  formatearFechaCorta,
  sumarDiasIso,
  renderBadgeUrgencia,
} from "./helpersDashboard";

export default function TablaProximasEntregas({
  cargando,
  metricas,
  fecha_limite,
  setFechaLimite,
}) {
  const anioSiguiente = new Date().getFullYear() + 1;

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div>
            <h5 className="fw-bold text-dark mb-1">Próximas Entregas Comprometidas</h5>
            <small className="text-secondary">
              Proyectos aprobados en curso que aún no han sido marcados como Entregados.
            </small>
          </div>

          <div className="d-flex flex-wrap align-items-end gap-2">
            <div>
              <label className="form-label small fw-semibold text-dark mb-1">
                <Calendar size={13} className="me-1" />
                Entregar antes de:
              </label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={fecha_limite}
                onChange={(e) => setFechaLimite(e.target.value)}
              />
            </div>

            <div className="btn-group btn-group-sm">
              {RANGOS_RAPIDOS_DIAS.map((rango) => (
                <button
                  key={rango.dias}
                  type="button"
                  onClick={() => setFechaLimite(sumarDiasIso(rango.dias))}
                  className="btn btn-outline-secondary"
                >
                  {rango.etiqueta}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFechaLimite(`${anioSiguiente}-01-01`)}
                className="btn btn-outline-secondary"
              >
                1 Ene {anioSiguiente}
              </button>
              {fecha_limite && (
                <button
                  type="button"
                  onClick={() => setFechaLimite("")}
                  className="btn btn-dark"
                >
                  Todas
                </button>
              )}
            </div>
          </div>
        </div>

        {metricas?.fecha_limite_aplicada && (
          <div className="alert alert-primary py-2 small mb-3 d-flex justify-content-between align-items-center">
            <span>
              Proyectos por entregar hasta el{" "}
              <strong>{formatearFechaCorta(metricas.fecha_limite_aplicada)}</strong>:{" "}
              <strong>{metricas.proximas_entregas?.length ?? 0}</strong> equipo(s).
            </span>
            <button
              type="button"
              onClick={() => setFechaLimite("")}
              className="btn btn-link btn-sm p-0 text-decoration-none"
            >
              Quitar filtro
            </button>
          </div>
        )}

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Folio</th>
                <th>Proyecto</th>
                <th>Cliente</th>
                <th>Sector</th>
                <th>Etapa Actual</th>
                <th>Fecha Compromiso</th>
                <th className="text-end">Urgencia</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td colSpan="7" className="text-center text-secondary py-4">
                    Cargando calendario de entregas...
                  </td>
                </tr>
              )}

              {!cargando &&
                (metricas?.proximas_entregas || []).map((item) => (
                  <tr
                    key={item.id_proyecto}
                    className={
                      item.nivel_alerta === "vencida"
                        ? "table-danger"
                        : item.nivel_alerta === "proxima"
                        ? "table-warning"
                        : ""
                    }
                  >
                    <td className="font-monospace fw-bold">{item.codigo_folio}</td>
                    <td className="fw-semibold text-dark">{item.nombre_proyecto}</td>
                    <td>{item.nombre_cliente}</td>
                    <td>{item.sector}</td>
                    <td>
                      <span className="badge text-bg-light border text-dark">
                        {item.etapa_fabricacion}
                      </span>
                    </td>
                    <td className="fw-semibold">
                      {formatearFechaCorta(item.fecha_compromiso_entrega)}
                    </td>
                    <td className="text-end">{renderBadgeUrgencia(item)}</td>
                  </tr>
                ))}

              {!cargando && (metricas?.proximas_entregas || []).length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center text-secondary py-4">
                    {metricas?.fecha_limite_aplicada
                      ? "No hay entregas pendientes antes de la fecha seleccionada."
                      : "No hay proyectos aprobados pendientes de entrega en este momento."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
