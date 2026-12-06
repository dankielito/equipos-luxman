// Barra interactiva de progreso de 5 etapas de fabricación en taller para proyectos aprobados.
import { FileCheck2 } from "lucide-react";
import { PASOS_FABRICACION } from "../parametros/parametrosVentasProyectos";

export default function BarraAvanceFabricacion({
  proyecto,
  pasoActual,
  porcentajeBarra,
  actaFirmada,
  enPaso4SinActa,
  cambiarEtapaFabricacion,
  alIrAActaEntrega,
}) {
  return (
    <div className="mt-3 p-3 rounded-3 bg-light border">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <span className="small fw-bold text-dark">
          Avance de Fabricación ({pasoActual} de 5):{" "}
          <span className="text-primary">{proyecto.etapa_fabricacion}</span>
        </span>

        <select
          className="form-select form-select-sm"
          style={{ maxWidth: "310px" }}
          value={proyecto.etapa_fabricacion}
          onChange={(e) => cambiarEtapaFabricacion(proyecto, e.target.value)}
        >
          {PASOS_FABRICACION.map((etapa, idx) => {
            const bloqueadaPorActa = etapa === "Entregado" && !actaFirmada;
            return (
              <option
                key={etapa}
                value={etapa}
                disabled={bloqueadaPorActa}
                title={
                  bloqueadaPorActa
                    ? "Requiere Acta de Entrega Logística firmada"
                    : undefined
                }
              >
                Paso {idx + 1}: {etapa}
                {bloqueadaPorActa
                  ? " — Requiere Acta de Entrega Logística firmada"
                  : ""}
              </option>
            );
          })}
        </select>
      </div>

      <div className="progress mb-2" style={{ height: "10px" }}>
        <div
          className={`progress-bar ${pasoActual === 5 ? "bg-success" : "bg-primary"}`}
          role="progressbar"
          style={{ width: `${porcentajeBarra}%` }}
          aria-valuenow={porcentajeBarra}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>

      <div className="row g-1 text-center" style={{ fontSize: "0.72rem" }}>
        {PASOS_FABRICACION.map((etapa, idx) => {
          const num = idx + 1;
          const completado = num <= pasoActual;
          const esActual = num === pasoActual;
          const bloqueadaPorActa = etapa === "Entregado" && !actaFirmada;
          return (
            <div className="col" key={etapa}>
              <span
                className="d-block w-100"
                title={
                  bloqueadaPorActa
                    ? "Requiere Acta de Entrega Logística firmada"
                    : `Cambiar a: ${etapa}`
                }
                style={bloqueadaPorActa ? { cursor: "not-allowed" } : undefined}
              >
                <button
                  type="button"
                  disabled={bloqueadaPorActa}
                  onClick={() => cambiarEtapaFabricacion(proyecto, etapa)}
                  className={`btn btn-sm w-100 py-1 px-1 text-truncate ${
                    esActual
                      ? "btn-primary fw-bold"
                      : completado
                      ? "btn-success-subtle text-success fw-semibold border border-success-subtle"
                      : "btn-outline-secondary"
                  }`}
                  style={{
                    fontSize: "0.72rem",
                    ...(bloqueadaPorActa ? { pointerEvents: "none", opacity: 0.55 } : {}),
                  }}
                >
                  {num}. {etapa}
                </button>
              </span>
            </div>
          );
        })}
      </div>

      {enPaso4SinActa && (
        <div className="mt-2 p-2 px-3 rounded-2 bg-primary-subtle border border-primary-subtle d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="small text-primary-emphasis">
            <strong>Listo para entrega:</strong> Requiere Acta de Entrega Logística
            firmada para avanzar a <strong>Paso 5: Entregado</strong>.
          </span>
          {alIrAActaEntrega && (
            <button
              type="button"
              onClick={() => alIrAActaEntrega(proyecto.id_proyecto)}
              className="btn btn-primary btn-sm fw-bold d-inline-flex align-items-center gap-1 shadow-sm"
            >
              <FileCheck2 size={15} />
              <span>Generar Acta de Entrega</span>
            </button>
          )}
        </div>
      )}

      {!actaFirmada && !enPaso4SinActa && (
        <div className="mt-2 small text-secondary" style={{ fontSize: "0.75rem" }}>
          Paso 5 (Entregado): Requiere Acta de Entrega Logística firmada.
        </div>
      )}
    </div>
  );
}
