// Gráficas SVG nativas de comparativa por sector industrial y embudo de etapas en taller.
import { Loader2 } from "lucide-react";
import { COLORES_SECTOR, COLORES_EMBUDO } from "../parametros/parametrosDashboard";
import { formatearMoneda } from "./helpersDashboard";

export default function GraficasDashboard({
  cargando,
  metricas,
  sectoresDashboard,
  maxMontoSector,
  maxCantidadSector,
  maxEtapa,
}) {
  return (
    <div className="row g-4 mb-4">
      {/* Gráfica 1: Proyectos y Monto por Sector Industrial */}
      <div className="col-lg-6">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0">
                  Proyectos y Monto por Sector Industrial
                </h5>
                <small className="text-secondary">
                  Comparativa de monto vendido vs. monto cotizado por industria
                </small>
              </div>
            </div>

            {cargando && !metricas ? (
              <div className="py-5 text-center text-secondary small">
                <Loader2 size={20} className="mb-spinner me-2" />
                Calculando sectores...
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {sectoresDashboard.map((item, idx) => {
                  const montoCot = Number(item.monto_cotizado || 0);
                  const montoVen = Number(item.monto_vendido || 0);
                  const usarEscalaMonto = maxMontoSector > 1;
                  const anchoCot = usarEscalaMonto
                    ? Math.min(100, (montoCot / maxMontoSector) * 100)
                    : Math.min(100, (item.cantidad_proyectos / maxCantidadSector) * 100);
                  const anchoVen = usarEscalaMonto
                    ? Math.min(100, (montoVen / maxMontoSector) * 100)
                    : Math.min(100, (item.cantidad_aprobados / maxCantidadSector) * 100);
                  const color = COLORES_SECTOR[idx % COLORES_SECTOR.length];

                  return (
                    <div key={item.sector}>
                      <div className="d-flex justify-content-between align-items-baseline small mb-1">
                        <div>
                          <strong className="text-dark">{item.sector}</strong>
                          <span className="badge text-bg-light border text-secondary ms-2">
                            {item.cantidad_proyectos}{" "}
                            {item.cantidad_proyectos === 1 ? "proyecto" : "proyectos"} (
                            {item.cantidad_aprobados} aprob.)
                          </span>
                        </div>
                        <div className="text-end">
                          <strong style={{ color }}>{formatearMoneda(montoVen)}</strong>
                          {montoCot > montoVen && (
                            <span className="text-secondary ms-1" style={{ fontSize: "0.73rem" }}>
                              / {formatearMoneda(montoCot)} cot.
                            </span>
                          )}
                        </div>
                      </div>

                      <svg
                        viewBox="0 0 400 14"
                        className="w-100 d-block rounded"
                        style={{ height: "14px", background: "#f1f5f9" }}
                      >
                        <rect
                          x="0"
                          y="0"
                          width={Math.max(anchoCot * 4, item.cantidad_proyectos > 0 ? 8 : 0)}
                          height="14"
                          rx="4"
                          fill="#cbd5e1"
                        />
                        <rect
                          x="0"
                          y="0"
                          width={Math.max(anchoVen * 4, item.cantidad_aprobados > 0 ? 8 : 0)}
                          height="14"
                          rx="4"
                          fill={color}
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gráfica 2: Embudo de Etapas de Fabricación */}
      <div className="col-lg-6">
        <div className="card shadow-sm border-0 h-100">
          <div className="card-body p-3 p-md-4">
            <div className="mb-3">
              <h5 className="fw-bold text-dark mb-0">Embudo de Etapas de Fabricación</h5>
              <small className="text-secondary">
                Distribución actual de los equipos aprobados a lo largo de las 5 fases de planta
              </small>
            </div>

            {cargando && !metricas ? (
              <div className="py-5 text-center text-secondary small">
                <Loader2 size={20} className="mb-spinner me-2" />
                Calculando embudo de planta...
              </div>
            ) : (
              <div className="d-flex flex-column gap-2 pt-1">
                {(metricas?.proyectos_por_etapa || []).map((etapa, idx) => {
                  const cant = Number(etapa.cantidad_proyectos || 0);
                  const anchoBaseEmbudo = 340 - idx * 32;
                  const anchoProporcional =
                    cant > 0
                      ? Math.max(90, (cant / maxEtapa) * 360)
                      : Math.max(70, anchoBaseEmbudo * 0.35);
                  const xInicio = (400 - anchoProporcional) / 2;
                  const color = COLORES_EMBUDO[idx % COLORES_EMBUDO.length];

                  return (
                    <div
                      key={etapa.etapa_fabricacion}
                      className="p-2 rounded-3 border bg-light"
                    >
                      <div className="d-flex justify-content-between align-items-center small mb-1 px-1">
                        <span className="fw-semibold text-dark">
                          {etapa.orden_paso}. {etapa.etapa_fabricacion}
                        </span>
                        <span
                          className="badge rounded-pill"
                          style={{
                            backgroundColor: cant > 0 ? color : "#e2e8f0",
                            color: cant > 0 ? "#ffffff" : "#475569",
                          }}
                        >
                          {cant} {cant === 1 ? "equipo" : "equipos"}
                        </span>
                      </div>

                      <svg viewBox="0 0 400 16" className="w-100 d-block" style={{ height: "16px" }}>
                        <rect x="0" y="2" width="400" height="12" rx="6" fill="#e2e8f0" />
                        <rect
                          x={xInicio}
                          y="2"
                          width={anchoProporcional}
                          height="12"
                          rx="6"
                          fill={cant > 0 ? color : "#cbd5e1"}
                          opacity={cant > 0 ? 1 : 0.55}
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
