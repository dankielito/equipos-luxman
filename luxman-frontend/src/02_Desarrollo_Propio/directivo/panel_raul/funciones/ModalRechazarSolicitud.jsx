// Modal 3 de Solicitudes Clientes: Confirmación para marcar una solicitud como Rechazada.
import { Mail } from 'lucide-react';

export default function ModalRechazarSolicitud({
  solicitudARechazar,
  setSolicitudARechazar,
  procesandoRechazo,
  confirmarRechazoSolicitud,
}) {
  if (!solicitudARechazar) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.58)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-danger text-white">
            <h5 className="modal-title fw-bold mb-0">Confirmar Rechazo de Solicitud</h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              disabled={procesandoRechazo}
              onClick={() => setSolicitudARechazar(null)}
            />
          </div>

          <div className="modal-body p-4 small">
            <p className="mb-2 text-dark">
              ¿Confirmas marcar como <strong>Rechazada</strong> la solicitud de{' '}
              <strong>{solicitudARechazar.nombre}</strong>
              {solicitudARechazar.empresa ? ` (${solicitudARechazar.empresa})` : ''}?
            </p>
            <p className="text-secondary mb-0">
              También puedes abrir enseguida el redactor de correo para explicarle el motivo al cliente.
            </p>
          </div>

          <div className="modal-footer bg-light d-flex flex-wrap justify-content-end gap-2">
            <button
              type="button"
              disabled={procesandoRechazo}
              onClick={() => setSolicitudARechazar(null)}
              className="btn btn-outline-secondary btn-sm"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={procesandoRechazo}
              onClick={() => confirmarRechazoSolicitud(false)}
              className="btn btn-danger btn-sm fw-semibold"
            >
              {procesandoRechazo ? 'Procesando...' : 'Solo rechazar'}
            </button>
            <button
              type="button"
              disabled={procesandoRechazo}
              onClick={() => confirmarRechazoSolicitud(true)}
              className="btn btn-dark btn-sm fw-semibold d-inline-flex align-items-center gap-1"
            >
              <Mail size={14} />
              <span>Rechazar y redactar correo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
