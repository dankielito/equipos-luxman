// Modal de Cierre de Venta (aprobación comercial, porcentaje de anticipo y fecha compromiso).
import { formatearMoneda } from "./helpersVentasProyectos";

export default function ModalCerrarVenta({
  proyectoEnCierre,
  setProyectoEnCierre,
  formCierre,
  setFormCierre,
  montoAnticipoCalculadoModal,
  procesandoCierre,
  errorModalCierre,
  ejecutarAprobacionVenta,
}) {
  if (!proyectoEnCierre) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.55)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <form onSubmit={ejecutarAprobacionVenta}>
            <div className="modal-header bg-dark text-white">
              <div>
                <h5 className="modal-title fw-bold mb-0">
                  Cerrar Venta • {proyectoEnCierre.codigo_folio}
                </h5>
                <small className="text-white-50">{proyectoEnCierre.nombre_proyecto}</small>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={() => setProyectoEnCierre(null)}
              />
            </div>

            <div className="modal-body p-4">
              <div className="d-flex justify-content-between align-items-center p-2 px-3 mb-3 rounded bg-light border">
                <span className="small text-secondary fw-semibold">
                  Monto Cotizado (sin IVA):
                </span>
                <strong className="fs-5 text-dark">
                  {formatearMoneda(proyectoEnCierre.monto_cotizado)}
                </strong>
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label fw-semibold small mb-1">
                    Porcentaje de anticipo (%) *
                  </label>
                  <div className="input-group">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      required
                      className="form-control"
                      value={formCierre.porcentaje_anticipo}
                      onChange={(e) =>
                        setFormCierre((prev) => ({
                          ...prev,
                          porcentaje_anticipo: e.target.value,
                        }))
                      }
                    />
                    <span className="input-group-text">%</span>
                  </div>
                </div>

                <div className="col-sm-6">
                  <label className="form-label fw-semibold small mb-1">
                    Monto de anticipo calculado
                  </label>
                  <input
                    type="text"
                    readOnly
                    className="form-control bg-light fw-bold text-success"
                    value={formatearMoneda(montoAnticipoCalculadoModal)}
                  />
                </div>

                <div className="col-sm-5">
                  <label className="form-label fw-semibold small mb-1">
                    RFC de facturación
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    className="form-control text-uppercase"
                    placeholder="Ej. LNO010101ABC"
                    value={formCierre.rfc_facturacion}
                    onChange={(e) =>
                      setFormCierre((prev) => ({
                        ...prev,
                        rfc_facturacion: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                </div>

                <div className="col-sm-7">
                  <label className="form-label fw-semibold small mb-1">
                    Razón social de facturación *
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    required
                    className="form-control"
                    placeholder="Razón social oficial"
                    value={formCierre.razon_social_facturacion}
                    onChange={(e) =>
                      setFormCierre((prev) => ({
                        ...prev,
                        razon_social_facturacion: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold small mb-1">
                    Fecha compromiso de entrega *
                  </label>
                  <input
                    type="date"
                    required
                    className="form-control"
                    value={formCierre.fecha_compromiso_entrega}
                    onChange={(e) =>
                      setFormCierre((prev) => ({
                        ...prev,
                        fecha_compromiso_entrega: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {errorModalCierre && (
                <div className="alert alert-danger py-2 small mt-3 mb-0">
                  {errorModalCierre}
                </div>
              )}
            </div>

            <div className="modal-footer bg-light">
              <button
                type="button"
                onClick={() => setProyectoEnCierre(null)}
                className="btn btn-outline-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={procesandoCierre}
                className="btn btn-success fw-bold"
              >
                {procesandoCierre ? "Aprobando..." : "Aprobar y Cerrar Venta"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
