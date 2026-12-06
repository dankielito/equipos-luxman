// Modal 4 de Solicitudes Clientes: Eliminación definitiva individual o vaciado de Papelera.
import { Trash2 } from 'lucide-react';

export default function ModalEliminarSolicitudPapelera({
  modalEliminarSolicitud,
  setModalEliminarSolicitud,
  totalPapelera,
  eliminandoSolicitudDefinitivo,
  confirmarEliminacionDefinitivaSolicitud,
}) {
  if (!modalEliminarSolicitud) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.58)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-dark text-white">
            <h5 className="modal-title fw-bold mb-0">
              {modalEliminarSolicitud.modo === 'vaciar'
                ? 'Vaciar Papelera de Solicitudes'
                : 'Eliminar Solicitud Definitivamente'}
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              disabled={eliminandoSolicitudDefinitivo}
              onClick={() => setModalEliminarSolicitud(null)}
            />
          </div>

          <div className="modal-body p-4 small">
            {modalEliminarSolicitud.modo === 'vaciar' ? (
              <>
                <p className="mb-2 text-dark fw-semibold">
                  ¿Deseas eliminar definitivamente las{' '}
                  <strong>{totalPapelera}</strong> solicitudes en la Papelera?
                </p>
                <p className="text-secondary mb-0">
                  Esta acción no se puede deshacer. Los proyectos que ya hayan sido aprobados
                  en <strong>Ventas y Proyectos</strong> se conservarán intactos.
                </p>
              </>
            ) : (
              <>
                <p className="mb-2 text-dark fw-semibold">
                  ¿Deseas eliminar de forma permanente la solicitud{' '}
                  <span className="font-monospace">
                    {modalEliminarSolicitud.solicitud?.folio ||
                      `#${modalEliminarSolicitud.solicitud?.id_solicitud}`}
                  </span>{' '}
                  de <strong>{modalEliminarSolicitud.solicitud?.nombre}</strong>?
                </p>
                <p className="text-secondary mb-0">
                  Esta acción borra el registro de solicitudes de forma permanente. Si la
                  solicitud tenía un proyecto aprobado en <strong>Ventas y Proyectos</strong>,
                  dicho proyecto no se verá afectado.
                </p>
              </>
            )}
          </div>

          <div className="modal-footer bg-light d-flex justify-content-end gap-2">
            <button
              type="button"
              disabled={eliminandoSolicitudDefinitivo}
              onClick={() => setModalEliminarSolicitud(null)}
              className="btn btn-outline-secondary btn-sm"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={eliminandoSolicitudDefinitivo}
              onClick={confirmarEliminacionDefinitivaSolicitud}
              className="btn btn-danger btn-sm fw-semibold d-inline-flex align-items-center gap-1"
            >
              <Trash2 size={14} />
              <span>
                {eliminandoSolicitudDefinitivo
                  ? 'Eliminando...'
                  : modalEliminarSolicitud.modo === 'vaciar'
                  ? 'Sí, vaciar papelera'
                  : 'Eliminar definitivamente'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
