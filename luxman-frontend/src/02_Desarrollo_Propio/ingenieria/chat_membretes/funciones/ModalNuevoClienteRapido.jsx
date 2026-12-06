// Mini-modal para registrar rápidamente un cliente en PostgreSQL desde Membretes.
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { SECTORES_DIRECTORIO } from '../parametros/parametrosMembretes';

export default function ModalNuevoClienteRapido({
  mostrarModalCliente,
  setMostrarModalCliente,
  guardandoCliente,
  errorModalCliente,
  formNuevoCliente,
  setFormNuevoCliente,
  guardarNuevoClienteRapido,
}) {
  if (!mostrarModalCliente) return null;

  return (
    <div
      className="mb-modal-backdrop"
      onClick={() => !guardandoCliente && setMostrarModalCliente(false)}
    >
      <div className="mb-modal-tarjeta" onClick={(e) => e.stopPropagation()}>
        <div className="mb-modal-cabecera">
          <div className="mb-modal-titulo">
            <span>Agregar nuevo cliente</span>
          </div>
          <button
            type="button"
            className="mb-modal-cerrar"
            disabled={guardandoCliente}
            onClick={() => setMostrarModalCliente(false)}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={guardarNuevoClienteRapido} className="mb-modal-cuerpo">
          <div className="mb-modal-grupo">
            <label className="mb-destinatario-label">
              Nombre o Razón Social <span className="mb-requerido">*</span>
            </label>
            <input
              type="text"
              className="mb-destinatario-input"
              maxLength={150}
              autoFocus
              required
              placeholder="Ej. Cosméticos Naturales SA de CV"
              value={formNuevoCliente.nombre_cliente}
              onChange={(e) =>
                setFormNuevoCliente((prev) => ({ ...prev, nombre_cliente: e.target.value }))
              }
            />
          </div>

          <div className="mb-modal-grupo">
            <label className="mb-destinatario-label">Nombre del cliente (opcional)</label>
            <input
              type="text"
              className="mb-destinatario-input"
              maxLength={200}
              placeholder="Nombre del cliente"
              value={formNuevoCliente.nombre_contacto}
              onChange={(e) =>
                setFormNuevoCliente((prev) => ({ ...prev, nombre_contacto: e.target.value }))
              }
            />
          </div>

          <div className="mb-modal-grupo">
            <label className="mb-destinatario-label">Sector industrial</label>
            <select
              className="mb-destinatario-select"
              value={formNuevoCliente.sector}
              onChange={(e) =>
                setFormNuevoCliente((prev) => ({ ...prev, sector: e.target.value }))
              }
            >
              {SECTORES_DIRECTORIO.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-modal-fila-doble">
            <div className="mb-modal-grupo">
              <label className="mb-destinatario-label">Teléfono (opcional)</label>
              <input
                type="text"
                className="mb-destinatario-input"
                maxLength={30}
                placeholder="Ej. 55 1234 5678"
                value={formNuevoCliente.telefono}
                onChange={(e) =>
                  setFormNuevoCliente((prev) => ({ ...prev, telefono: e.target.value }))
                }
              />
            </div>

            <div className="mb-modal-grupo">
              <label className="mb-destinatario-label">Correo (opcional)</label>
              <input
                type="email"
                className="mb-destinatario-input"
                maxLength={150}
                placeholder="compras@empresa.com"
                value={formNuevoCliente.correo}
                onChange={(e) =>
                  setFormNuevoCliente((prev) => ({ ...prev, correo: e.target.value }))
                }
              />
            </div>
          </div>

          {errorModalCliente && (
            <div className="mb-destinatario-alerta">
              <AlertCircle size={15} strokeWidth={2} />
              <span>{errorModalCliente}</span>
            </div>
          )}

          <div className="mb-modal-acciones">
            <button
              type="button"
              className="mb-btn-accion-historial"
              disabled={guardandoCliente}
              onClick={() => setMostrarModalCliente(false)}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="mb-descargar"
              disabled={guardandoCliente}
            >
              {guardandoCliente ? (
                <>
                  <Loader2 size={15} className="mb-spinner" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  <span>Guardar y seleccionar</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
