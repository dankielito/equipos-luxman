// Fila superior de 4 tarjetas KPI del Dashboard Ejecutivo.
import { formatearMoneda } from "./helpersDashboard";

export default function TarjetasKpiDashboard({ metricas }) {
  return (
    <div className="row g-3 mb-4">
      {/* KPI 1: Tasa de Cierre (%) */}
      <div className="col-sm-6 col-xl-3">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold text-uppercase">
                Tasa de Cierre
              </span>
              <span className="badge text-bg-primary-subtle text-primary rounded-pill">
                Conversión
              </span>
            </div>
            <div className="display-6 fw-bold text-primary mb-1">
              {metricas ? `${Number(metricas.tasa_cierre_porcentaje || 0).toFixed(1)}%` : "—"}
            </div>
            <div className="small text-secondary">
              <strong>{metricas?.total_aprobadas ?? 0}</strong> aprobadas de{" "}
              <strong>{metricas?.total_cotizaciones ?? 0}</strong> cotizadas (
              {metricas?.total_pendientes ?? 0} pendientes · {metricas?.total_rechazadas ?? 0}{" "}
              rechazadas)
            </div>
          </div>
        </div>
      </div>

      {/* KPI 2: Monto Total Vendido (MXN) */}
      <div className="col-sm-6 col-xl-3">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold text-uppercase">
                Monto Total Vendido
              </span>
            </div>
            <div className="fs-3 fw-bold text-dark mb-1">
              {metricas ? formatearMoneda(metricas.monto_total_vendido) : "—"}
            </div>
            <div className="small text-secondary">
              Volumen cotizado global:{" "}
              <strong>
                {metricas ? formatearMoneda(metricas.monto_total_cotizado) : "$0.00"}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* KPI 3: Anticipos Recibidos (MXN) */}
      <div className="col-sm-6 col-xl-3">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold text-uppercase">
                Anticipos Recibidos
              </span>
              <span className="badge text-bg-success-subtle text-success rounded-pill">
                Flujo real
              </span>
            </div>
            <div className="fs-3 fw-bold text-success mb-1">
              {metricas ? formatearMoneda(metricas.monto_total_anticipos) : "—"}
            </div>
            <div className="small text-secondary">
              Saldo por liquidar en ventas:{" "}
              <strong>
                {metricas
                  ? formatearMoneda(
                      Math.max(
                        0,
                        Number(metricas.monto_total_vendido || 0) -
                          Number(metricas.monto_total_anticipos || 0)
                      )
                    )
                  : "$0.00"}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* KPI 4: Proyectos Activos en Taller */}
      <div className="col-sm-6 col-xl-3">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold text-uppercase">
                Proyectos Activos en Taller
              </span>
            </div>
            <div className="display-6 fw-bold text-dark mb-1">
              {metricas ? metricas.proyectos_activos_taller : "—"}
            </div>
            <div className="small text-secondary d-flex flex-wrap gap-2">
              <span>
                Clientes: <strong>{metricas?.total_clientes ?? 0}</strong>
              </span>
              <span>·</span>
              <span>
                Solicitudes web sin atender:{" "}
                <strong className="text-warning-emphasis">
                  {metricas?.solicitudes_pendientes ?? 0}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
