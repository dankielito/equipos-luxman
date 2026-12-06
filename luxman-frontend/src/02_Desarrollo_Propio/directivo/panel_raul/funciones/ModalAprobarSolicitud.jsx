// Modal 2 de Solicitudes Clientes: Aprobar solicitud y convertirla a proyecto con folio único.
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';

export default function ModalAprobarSolicitud({
  modalAprobar,
  setModalAprobar,
  procesandoAprobacion,
  errorModalAprobar,
  confirmarAprobacionSolicitud,
}) {
  if (!modalAprobar) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.58)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <form
          onSubmit={confirmarAprobacionSolicitud}
          className="modal-content border-0 shadow-lg"
        >
          <div className="modal-header bg-success text-white">
            <div>
              <h5 className="modal-title fw-bold mb-0">Aprobar Solicitud Comercial</h5>
              <small className="text-white-50">
                Conserva su folio único en Ventas y Proyectos e inicia la etapa 1 de fabricación
              </small>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              disabled={procesandoAprobacion}
              onClick={() => setModalAprobar(null)}
            />
          </div>

          <div className="modal-body p-4 small">
            <div className="p-2 px-3 rounded bg-light border mb-3">
              {(modalAprobar.solicitud.folio || modalAprobar.solicitud.folio_proyecto) && (
                <div className="mb-1">
                  <strong>Folio único a conservar:</strong>{' '}
                  <span className="badge text-bg-dark font-monospace">
                    {modalAprobar.solicitud.folio || modalAprobar.solicitud.folio_proyecto}
                  </span>
                </div>
              )}
              <div>
                <strong>Cliente:</strong>{' '}
                {modalAprobar.solicitud.empresa || modalAprobar.solicitud.nombre}
              </div>
              <div className="text-secondary">
                <strong>Contacto:</strong> {modalAprobar.solicitud.correo} ·{' '}
                {modalAprobar.solicitud.telefono}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold text-dark mb-1">
                Nombre del proyecto <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={200}
                className="form-control form-control-sm"
                value={modalAprobar.nombre_proyecto}
                onChange={(e) =>
                  setModalAprobar((prev) => ({
                    ...prev,
                    nombre_proyecto: e.target.value,
                  }))
                }
              />
            </div>

            <div className="row g-2 mb-3">
              <div className="col-sm-7">
                <label className="form-label fw-semibold text-dark mb-1">
                  Monto cotizado sin IVA (MXN)
                </label>
                <div className="input-group input-group-sm">
                  <span className="input-group-text">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Opcional (ej. 135000)"
                    className="form-control"
                    value={modalAprobar.monto_cotizado}
                    onChange={(e) =>
                      setModalAprobar((prev) => ({
                        ...prev,
                        monto_cotizado: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="col-sm-5">
                <label className="form-label fw-semibold text-dark mb-1">
                  Anticipo (%)
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  className="form-control form-control-sm"
                  value={modalAprobar.porcentaje_anticipo}
                  onChange={(e) =>
                    setModalAprobar((prev) => ({
                      ...prev,
                      porcentaje_anticipo: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="mb-1">
              <label className="form-label fw-semibold text-dark mb-1">
                Fecha compromiso de entrega{' '}
                <span className="text-secondary fw-normal">(opcional)</span>
              </label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={modalAprobar.fecha_compromiso_entrega}
                onChange={(e) =>
                  setModalAprobar((prev) => ({
                    ...prev,
                    fecha_compromiso_entrega: e.target.value,
                  }))
                }
              />
            </div>

            {errorModalAprobar && (
              <div className="alert alert-danger py-2 small mt-3 mb-0 d-flex align-items-center gap-2">
                <AlertTriangle size={15} className="flex-shrink-0" />
                <span>{errorModalAprobar}</span>
              </div>
            )}
          </div>

          <div className="modal-footer bg-light">
            <button
              type="button"
              disabled={procesandoAprobacion}
              onClick={() => setModalAprobar(null)}
              className="btn btn-outline-secondary btn-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={procesandoAprobacion}
              className="btn btn-success btn-sm px-3 fw-semibold d-inline-flex align-items-center gap-2"
            >
              {procesandoAprobacion ? (
                <>
                  <Loader2 size={15} className="mb-spinner" />
                  <span>Aprobando solicitud...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  <span>Confirmar Aprobación</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
