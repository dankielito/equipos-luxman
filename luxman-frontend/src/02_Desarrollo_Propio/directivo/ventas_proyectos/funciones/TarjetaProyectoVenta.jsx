// Tarjeta individual de proyecto de venta con indicadores, avance en planta y acciones comerciales.
import {
  Building2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Trash2,
  RotateCcw,
  FileCheck2,
  FileText,
  FileDown,
  Calendar,
  Clock,
} from "lucide-react";
import {
  formatearMoneda,
  formatearFechaCorta,
  obtenerIndicePaso,
  obtenerMetaEstadoFacturacion,
} from "./helpersVentasProyectos";
import BarraAvanceFabricacion from "./BarraAvanceFabricacion";

export default function TarjetaProyectoVenta({
  proyecto: p,
  pestanaVista,
  idDescargandoFactura,
  abrirModalCerrarVenta,
  abrirModalFacturacion,
  descargarFacturaPdf,
  rechazarProyecto,
  cambiarEtapaFabricacion,
  moverProyectoAPapelera,
  restaurarProyecto,
  eliminarProyectoDefinitivo,
  alIrAActaEntrega,
}) {
  const pasoActual = obtenerIndicePaso(p.etapa_fabricacion);
  const porcentajeBarra = p.estado_venta === "APROBADO" ? Math.max(20, pasoActual * 20) : 0;

  const colorEstado =
    p.estado_venta === "APROBADO"
      ? "success"
      : p.estado_venta === "RECHAZADO"
      ? "danger"
      : "warning";

  const metaFactura = obtenerMetaEstadoFacturacion(p.estado_facturacion);
  const yaFacturado =
    p.estado_venta === "APROBADO" &&
    p.estado_facturacion &&
    p.estado_facturacion.toUpperCase() !== "PENDIENTE";
  const actaFirmada = Boolean(p.acta_entrega_generada);
  const enPaso4SinActa =
    p.estado_venta === "APROBADO" &&
    p.etapa_fabricacion === "Listo para Entrega" &&
    !actaFirmada;

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
              <span className="badge text-bg-dark fs-6 font-monospace">
                {p.codigo_folio}
              </span>
              <span className={`badge text-bg-${colorEstado}`}>{p.estado_venta}</span>
              <span className="badge text-bg-light border text-secondary">
                {p.sector}
              </span>
              {p.estado_venta === "APROBADO" && (
                <span className={`badge ${metaFactura.clase}`}>
                  {metaFactura.etiqueta}
                </span>
              )}
              {yaFacturado && p.folio_factura && (
                <span className="badge text-bg-primary font-monospace">
                  {p.folio_factura}
                </span>
              )}
              {p.folio_calculo && (
                <span className="badge text-bg-info-subtle text-primary border">
                  CALC-{String(p.folio_calculo).padStart(5, "0")}
                </span>
              )}
              {actaFirmada && (
                <span
                  className="badge bg-success-subtle text-success-emphasis border border-success-subtle d-inline-flex align-items-center gap-1"
                  title={
                    p.nombre_receptor_acta
                      ? `Recibió: ${p.nombre_receptor_acta}${
                          p.fecha_acta_entrega
                            ? ` (${formatearFechaCorta(p.fecha_acta_entrega)})`
                            : ""
                        }`
                      : "Acta de Entrega Logística firmada"
                  }
                >
                  <FileCheck2 size={12} />
                  <span>Acta de Entrega Firmada</span>
                </span>
              )}
            </div>

            <h5 className="fw-bold text-dark mb-1">{p.nombre_proyecto}</h5>
            <div className="small text-secondary d-flex flex-wrap gap-3">
              <span>
                <Building2 size={14} className="me-1" />
                <strong>Cliente:</strong> {p.nombre_cliente || "Sin cliente asignado"}
              </span>
              <span>
                <Calendar size={14} className="me-1" />
                <strong>Creado:</strong> {formatearFechaCorta(p.fecha_creacion)}
              </span>
              {p.fecha_compromiso_entrega && (
                <span className="text-primary fw-semibold">
                  <Clock size={14} className="me-1" />
                  Entrega compromiso: {formatearFechaCorta(p.fecha_compromiso_entrega)}
                </span>
              )}
            </div>
          </div>

          <div className="text-md-end">
            <div className="small text-secondary">Monto Cotizado (sin IVA)</div>
            <div className="fs-4 fw-bold text-dark">
              {formatearMoneda(p.monto_cotizado)}
            </div>
            {p.estado_venta === "APROBADO" && (
              <div className="small text-success fw-semibold">
                Anticipo ({p.porcentaje_anticipo}%): {formatearMoneda(p.monto_anticipo)}
              </div>
            )}
            {yaFacturado && p.total_factura > 0 && (
              <div className="small text-primary fw-semibold">
                Total c/IVA: {formatearMoneda(p.total_factura)}
              </div>
            )}
          </div>
        </div>

        {p.estado_venta === "APROBADO" &&
          (p.razon_social_facturacion || p.rfc_facturacion || yaFacturado) && (
            <div className="mt-2 pt-2 border-top small text-secondary d-flex flex-wrap gap-3">
              <span>
                <strong>Receptor:</strong>{" "}
                {p.razon_social_facturacion || p.nombre_cliente || "—"}
              </span>
              {p.rfc_facturacion && (
                <span>
                  <strong>RFC:</strong> {p.rfc_facturacion}
                </span>
              )}
              {yaFacturado && p.uso_cfdi && (
                <span>
                  <strong>Uso CFDI:</strong> {p.uso_cfdi}
                </span>
              )}
              {yaFacturado && p.metodo_pago && (
                <span>
                  <strong>Pago:</strong> {p.metodo_pago} • {p.forma_pago || "03"}
                </span>
              )}
            </div>
          )}

        {pestanaVista === "activos" && p.estado_venta === "APROBADO" && (
          <BarraAvanceFabricacion
            proyecto={p}
            pasoActual={pasoActual}
            porcentajeBarra={porcentajeBarra}
            actaFirmada={actaFirmada}
            enPaso4SinActa={enPaso4SinActa}
            cambiarEtapaFabricacion={cambiarEtapaFabricacion}
            alIrAActaEntrega={alIrAActaEntrega}
          />
        )}

        <div className="d-flex flex-wrap justify-content-end gap-2 mt-3 pt-2 border-top">
          {pestanaVista === "activos" ? (
            <>
              {p.estado_venta === "COTIZADO" && (
                <>
                  <button
                    type="button"
                    onClick={() => abrirModalCerrarVenta(p)}
                    className="btn btn-success btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                  >
                    <CheckCircle2 size={15} />
                    <span>Cerrar Venta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => rechazarProyecto(p)}
                    className="btn btn-outline-warning btn-sm fw-semibold"
                  >
                    Rechazar
                  </button>
                </>
              )}

              {p.estado_venta === "APROBADO" && (
                <>
                  <button
                    type="button"
                    onClick={() => abrirModalFacturacion(p)}
                    className={`btn btn-sm fw-semibold d-inline-flex align-items-center gap-1 ${
                      yaFacturado ? "btn-outline-primary" : "btn-primary"
                    }`}
                  >
                    <FileText size={14} />
                    <span>{yaFacturado ? "Ver Factura" : "Facturar"}</span>
                  </button>

                  {yaFacturado && (
                    <button
                      type="button"
                      disabled={idDescargandoFactura === p.id_proyecto}
                      onClick={() => descargarFacturaPdf(p)}
                      className="btn btn-success btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                    >
                      {idDescargandoFactura === p.id_proyecto ? (
                        <Loader2 size={14} className="mb-spinner" />
                      ) : (
                        <FileDown size={14} />
                      )}
                      <span>Descargar Factura PDF</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => abrirModalCerrarVenta(p)}
                    className="btn btn-outline-secondary btn-sm"
                  >
                    Editar datos de cierre / entrega
                  </button>
                </>
              )}

              {p.estado_venta === "RECHAZADO" && (
                <button
                  type="button"
                  onClick={() => abrirModalCerrarVenta(p)}
                  className="btn btn-outline-success btn-sm"
                >
                  Reabrir y Cerrar Venta
                </button>
              )}

              <button
                type="button"
                onClick={() => moverProyectoAPapelera(p)}
                className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
              >
                <Trash2 size={14} />
                <span>Borrar</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => restaurarProyecto(p)}
                className="btn btn-outline-success btn-sm d-inline-flex align-items-center gap-1"
              >
                <RotateCcw size={14} />
                <span>Restaurar</span>
              </button>
              <button
                type="button"
                onClick={() => eliminarProyectoDefinitivo(p)}
                className="btn btn-danger btn-sm d-inline-flex align-items-center gap-1"
              >
                <AlertTriangle size={14} />
                <span>Eliminar definitivo</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
