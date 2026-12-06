// Modal de Facturación Fiscal CFDI 4.0 (anticipo o 100%, catálogos SAT y desglose con IVA 16%).
import { FileDown } from "lucide-react";
import {
  CATALOGO_USO_CFDI,
  CATALOGO_REGIMEN_FISCAL,
  CATALOGO_METODO_PAGO,
  CATALOGO_FORMA_PAGO,
} from "../parametros/parametrosVentasProyectos";
import { formatearMoneda } from "./helpersVentasProyectos";

export default function ModalFacturacion({
  proyectoEnFacturacion,
  setProyectoEnFacturacion,
  formFactura,
  setFormFactura,
  desgloseFacturaModal,
  procesandoFactura,
  idDescargandoFactura,
  errorModalFactura,
  ejecutarFacturacion,
  descargarFacturaPdf,
}) {
  if (!proyectoEnFacturacion) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.58)", overflowY: "auto" }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <form onSubmit={ejecutarFacturacion}>
            <div className="modal-header bg-primary text-white">
              <div>
                <h5 className="modal-title fw-bold mb-0 d-flex align-items-center gap-2">
                  <span>
                    Facturación Comercial • {proyectoEnFacturacion.codigo_folio}
                  </span>
                  {proyectoEnFacturacion.folio_factura && (
                    <span className="badge text-bg-light text-primary font-monospace">
                      {proyectoEnFacturacion.folio_factura}
                    </span>
                  )}
                </h5>
                <small className="text-white-50">
                  {proyectoEnFacturacion.nombre_proyecto}
                </small>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setProyectoEnFacturacion(null)}
              />
            </div>

            <div className="modal-body p-4">
              <label className="form-label fw-bold small text-dark mb-2">
                1. Selecciona el alcance a facturar
              </label>
              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <button
                    type="button"
                    disabled={Number(proyectoEnFacturacion.monto_anticipo || 0) <= 0}
                    onClick={() =>
                      setFormFactura((prev) => ({
                        ...prev,
                        estado_facturacion: "ANTICIPO_FACTURADO",
                        metodo_pago: "PPD",
                      }))
                    }
                    className={`btn w-100 text-start p-3 border ${
                      formFactura.estado_facturacion === "ANTICIPO_FACTURADO"
                        ? "btn-primary text-white shadow-sm"
                        : "btn-outline-secondary text-dark bg-white"
                    }`}
                  >
                    <div className="fw-bold">
                      Facturar Anticipo ({proyectoEnFacturacion.porcentaje_anticipo}%)
                    </div>
                    <div
                      className={`small ${
                        formFactura.estado_facturacion === "ANTICIPO_FACTURADO"
                          ? "text-white-50"
                          : "text-secondary"
                      }`}
                    >
                      Base sin IVA: {formatearMoneda(proyectoEnFacturacion.monto_anticipo)}
                    </div>
                  </button>
                </div>

                <div className="col-md-6">
                  <button
                    type="button"
                    onClick={() =>
                      setFormFactura((prev) => ({
                        ...prev,
                        estado_facturacion: "FACTURADO_TOTAL",
                        metodo_pago: "PUE",
                      }))
                    }
                    className={`btn w-100 text-start p-3 border ${
                      formFactura.estado_facturacion === "FACTURADO_TOTAL"
                        ? "btn-primary text-white shadow-sm"
                        : "btn-outline-secondary text-dark bg-white"
                    }`}
                  >
                    <div className="fw-bold">Facturar 100% del Proyecto</div>
                    <div
                      className={`small ${
                        formFactura.estado_facturacion === "FACTURADO_TOTAL"
                          ? "text-white-50"
                          : "text-secondary"
                      }`}
                    >
                      Base sin IVA: {formatearMoneda(proyectoEnFacturacion.monto_cotizado)}
                    </div>
                  </button>
                </div>
              </div>

              <label className="form-label fw-bold small text-dark mb-2">
                2. Datos fiscales del receptor y método de pago
              </label>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label fw-semibold small mb-1">
                    RFC del receptor *
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    required
                    className="form-control text-uppercase font-monospace"
                    placeholder="Ej. LNO010101ABC"
                    value={formFactura.rfc_facturacion}
                    onChange={(e) =>
                      setFormFactura((prev) => ({
                        ...prev,
                        rfc_facturacion: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                </div>

                <div className="col-md-8">
                  <label className="form-label fw-semibold small mb-1">
                    Razón social de facturación *
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    required
                    className="form-control"
                    value={formFactura.razon_social_facturacion}
                    onChange={(e) =>
                      setFormFactura((prev) => ({
                        ...prev,
                        razon_social_facturacion: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-1">Uso de CFDI</label>
                  <select
                    className="form-select"
                    value={formFactura.uso_cfdi}
                    onChange={(e) =>
                      setFormFactura((prev) => ({ ...prev, uso_cfdi: e.target.value }))
                    }
                  >
                    {CATALOGO_USO_CFDI.map((op) => (
                      <option key={op} value={op}>
                        {op}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-1">
                    Régimen fiscal del receptor
                  </label>
                  <select
                    className="form-select"
                    value={formFactura.regimen_fiscal}
                    onChange={(e) =>
                      setFormFactura((prev) => ({ ...prev, regimen_fiscal: e.target.value }))
                    }
                  >
                    {CATALOGO_REGIMEN_FISCAL.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-1">Método de pago</label>
                  <select
                    className="form-select"
                    value={formFactura.metodo_pago}
                    onChange={(e) =>
                      setFormFactura((prev) => ({ ...prev, metodo_pago: e.target.value }))
                    }
                  >
                    {CATALOGO_METODO_PAGO.map((m) => (
                      <option key={m.valor} value={m.valor}>
                        {m.texto}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-1">Forma de pago</label>
                  <select
                    className="form-select"
                    value={formFactura.forma_pago}
                    onChange={(e) =>
                      setFormFactura((prev) => ({ ...prev, forma_pago: e.target.value }))
                    }
                  >
                    {CATALOGO_FORMA_PAGO.map((fp) => (
                      <option key={fp} value={fp}>
                        {fp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-3 bg-light border">
                <div className="row g-2 text-center text-md-end align-items-center">
                  <div className="col-md-4">
                    <div className="small text-secondary">Subtotal (sin IVA)</div>
                    <div className="fs-6 fw-bold text-dark">
                      {formatearMoneda(desgloseFacturaModal.subtotal)}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-secondary">IVA Trasladado (16%)</div>
                    <div className="fs-6 fw-bold text-dark">
                      {formatearMoneda(desgloseFacturaModal.iva)}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-primary fw-semibold">Total Factura (MXN)</div>
                    <div className="fs-5 fw-bold text-primary">
                      {formatearMoneda(desgloseFacturaModal.total)}
                    </div>
                  </div>
                </div>
              </div>

              {errorModalFactura && (
                <div className="alert alert-danger py-2 small mt-3 mb-0">
                  {errorModalFactura}
                </div>
              )}
            </div>

            <div className="modal-footer bg-light d-flex flex-wrap justify-content-between gap-2">
              <div>
                {proyectoEnFacturacion.estado_facturacion &&
                  proyectoEnFacturacion.estado_facturacion.toUpperCase() !== "PENDIENTE" && (
                    <button
                      type="button"
                      disabled={idDescargandoFactura === proyectoEnFacturacion.id_proyecto}
                      onClick={() => descargarFacturaPdf(proyectoEnFacturacion)}
                      className="btn btn-success fw-semibold d-inline-flex align-items-center gap-1"
                    >
                      <FileDown size={16} />
                      <span>Descargar Factura PDF</span>
                    </button>
                  )}
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setProyectoEnFacturacion(null)}
                  className="btn btn-outline-secondary"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={procesandoFactura}
                  className="btn btn-primary fw-bold"
                >
                  {procesandoFactura
                    ? "Emitiendo..."
                    : proyectoEnFacturacion.folio_factura
                    ? "Actualizar Factura"
                    : "Emitir y Guardar Factura"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
