/**
 * Formulario de captura de nueva Acta de Recepción de Equipo con selector de proyecto,
 * datos del receptor, observaciones y lienzo <canvas> de firma digital de conformidad.
 */
import {
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Building2,
  Calendar,
} from "lucide-react";
import {
  CONFIG_CANVAS_FIRMA,
  REGLAS_VALIDACION_ACTA,
  TEXTOS_ACTA_LOGISTICA,
} from "../parametros/parametrosActaLogistica";

export function FormularioNuevaActa({
  datosActa,
  actualizarCampoActa,
  proyectosPendientes,
  proyectosPaso4,
  proyectosEnProceso,
  proyectoSeleccionadoObj,
  cargandoDatos,
  alIrAVentas,
  lienzoRef,
  hayFirma,
  empezarFirma,
  dibujarFirma,
  terminarFirma,
  limpiarFirma,
  mensajeError,
  setMensajeError,
  guardando,
  puedeConfirmarActa,
  registrarActa,
}) {
  return (
    <form onSubmit={registrarActa} className="card shadow-sm border-0 mb-4">
      <div className="card-body p-4">
        <h5 className="fw-bold text-dark mb-3">{TEXTOS_ACTA_LOGISTICA.tituloFormulario}</h5>

        {!cargandoDatos && proyectosPendientes.length === 0 && (
          <div className="alert alert-info py-2 small d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <span>
              No hay proyectos aprobados pendientes de entrega en este momento. Cuando apruebes un proyecto en{" "}
              <strong>Ventas y Proyectos</strong>, aparecerá aquí listo para su entrega.
            </span>
            {alIrAVentas && (
              <button
                type="button"
                onClick={alIrAVentas}
                className="btn btn-primary btn-sm fw-semibold"
              >
                Ir a Ventas y Proyectos
              </button>
            )}
          </div>
        )}

        <div className="row g-3">
          <div className="col-12">
            <label className="form-label fw-semibold small text-dark mb-1">
              Proyecto aprobado a entregar <span className="text-danger">*</span>
            </label>
            <select
              className="form-select"
              value={datosActa.id_proyecto}
              onChange={(e) => {
                actualizarCampoActa("id_proyecto", e.target.value);
                setMensajeError("");
              }}
              required
            >
              <option value="">— Selecciona un proyecto APROBADO pendiente de entrega —</option>
              {proyectosPaso4.length > 0 && (
                <optgroup label="Paso 4 — Listo para Entrega (Prioritarios)">
                  {proyectosPaso4.map((p) => (
                    <option key={p.id_proyecto} value={p.id_proyecto}>
                      {p.codigo_folio} • {p.nombre_proyecto} —{" "}
                      {p.nombre_cliente || "Sin cliente"} (Listo para Entrega)
                    </option>
                  ))}
                </optgroup>
              )}
              {proyectosEnProceso.length > 0 && (
                <optgroup label="En taller / Etapas previas (Pasos 1 a 3)">
                  {proyectosEnProceso.map((p) => (
                    <option key={p.id_proyecto} value={p.id_proyecto}>
                      {p.codigo_folio} • {p.nombre_proyecto} —{" "}
                      {p.nombre_cliente || "Sin cliente"} (Etapa: {p.etapa_fabricacion})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            {proyectoSeleccionadoObj && (
              <div className="mt-2 p-2 px-3 rounded bg-light border small d-flex flex-wrap gap-3 text-secondary">
                <span>
                  <Building2 size={14} className="me-1 text-primary" />
                  <strong>Cliente:</strong>{" "}
                  {proyectoSeleccionadoObj.nombre_cliente || "Sin cliente asignado"}
                </span>
                <span>
                  <strong>Etapa actual:</strong> {proyectoSeleccionadoObj.etapa_fabricacion}
                </span>
                {proyectoSeleccionadoObj.fecha_compromiso_entrega && (
                  <span>
                    <Calendar size={14} className="me-1" />
                    <strong>Fecha compromiso:</strong>{" "}
                    {proyectoSeleccionadoObj.fecha_compromiso_entrega}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small text-dark mb-1">
              Nombre completo de quien recibe <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              maxLength={REGLAS_VALIDACION_ACTA.maxNombreReceptor}
              className="form-control"
              value={datosActa.nombre_receptor}
              onChange={(e) => actualizarCampoActa("nombre_receptor", e.target.value)}
              placeholder="Ej. Ing. Roberto Méndez"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small text-dark mb-1">
              Puesto / Cargo de quien recibe{" "}
              <span className="text-secondary fw-normal">(opcional)</span>
            </label>
            <input
              type="text"
              maxLength={REGLAS_VALIDACION_ACTA.maxPuestoReceptor}
              className="form-control"
              value={datosActa.puesto_receptor}
              onChange={(e) => actualizarCampoActa("puesto_receptor", e.target.value)}
              placeholder="Ej. Jefe de Mantenimiento / Almacén"
            />
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold small text-dark mb-1">
              Observaciones de entrega
            </label>
            <textarea
              className="form-control"
              rows={REGLAS_VALIDACION_ACTA.filasObservaciones}
              value={datosActa.observaciones}
              onChange={(e) => actualizarCampoActa("observaciones", e.target.value)}
              placeholder="Condiciones físicas del tanque, empaques, manuales entregados..."
            />
          </div>

          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label fw-semibold small text-dark mb-0">
                Firma digital de conformidad (dibuja con el mouse o el dedo){" "}
                <span className="text-danger">*</span>
              </label>
              <button
                type="button"
                onClick={limpiarFirma}
                className="btn btn-outline-secondary btn-sm py-0 px-2"
              >
                Limpiar firma
              </button>
            </div>
            <canvas
              ref={lienzoRef}
              width={CONFIG_CANVAS_FIRMA.ancho}
              height={CONFIG_CANVAS_FIRMA.alto}
              className="border border-2 rounded bg-white w-100"
              style={{
                touchAction: "none",
                cursor: "crosshair",
                maxHeight: CONFIG_CANVAS_FIRMA.altoMaximoCss,
              }}
              onPointerDown={empezarFirma}
              onPointerMove={dibujarFirma}
              onPointerUp={terminarFirma}
              onPointerLeave={terminarFirma}
            />
            {hayFirma ? (
              <div className="mt-1 small text-success fw-semibold d-flex align-items-center gap-1">
                <CheckCircle2 size={14} />
                <span>Firma digital del cliente capturada.</span>
              </div>
            ) : (
              <div className="mt-1 small text-secondary">
                Requisito obligatorio: captura la firma del receptor en el recuadro para
                habilitar la confirmación del acta.
              </div>
            )}
          </div>
        </div>

        {mensajeError && (
          <div className="alert alert-danger py-2 small mt-3 mb-0 d-flex align-items-center gap-2">
            <AlertTriangle size={17} />
            <span>{mensajeError}</span>
          </div>
        )}

        <div className="mt-3">
          <button
            type="submit"
            disabled={guardando || proyectosPendientes.length === 0 || !puedeConfirmarActa}
            title={
              !puedeConfirmarActa
                ? TEXTOS_ACTA_LOGISTICA.tooltipConfirmarDeshabilitado
                : undefined
            }
            className="btn btn-success px-4 py-2 fw-bold d-inline-flex align-items-center gap-2"
          >
            {guardando ? (
              <>
                <Loader2 size={18} className="mb-spinner" />
                <span>Generando acta y descargando PDF...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                <span>Generar Acta de Entrega y Marcar como Entregado</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
