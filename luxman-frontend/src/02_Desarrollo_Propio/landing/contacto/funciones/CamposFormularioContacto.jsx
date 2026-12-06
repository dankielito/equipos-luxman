/**
 * Campos de captura, alerta de error y botón de envío del formulario de contacto.
 */
import { Send, Loader2, AlertTriangle } from 'lucide-react';
import {
  TIPOS_EQUIPO,
  REGLAS_VALIDACION_CONTACTO,
  TEXTOS_CONTACTO,
} from '../parametros/parametrosContacto';

export function CamposFormularioContacto({
  datos,
  estado,
  mensajeError,
  manejarCambio,
  manejarEnvio,
}) {
  return (
    <form onSubmit={manejarEnvio}>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="cf-nombre" className="form-label fw-semibold text-dark">
            Nombre completo *
          </label>
          <input
            id="cf-nombre"
            name="nombre"
            className="form-control input-cristal"
            value={datos.nombre}
            onChange={manejarCambio}
            maxLength={REGLAS_VALIDACION_CONTACTO.maxNombre}
            required
            autoComplete="name"
          />
        </div>
        <div className="col-md-6">
          <label htmlFor="cf-empresa" className="form-label fw-semibold text-dark">
            Empresa
          </label>
          <input
            id="cf-empresa"
            name="empresa"
            className="form-control input-cristal"
            value={datos.empresa}
            onChange={manejarCambio}
            maxLength={REGLAS_VALIDACION_CONTACTO.maxEmpresa}
            autoComplete="organization"
          />
        </div>
        <div className="col-md-6">
          <label htmlFor="cf-correo" className="form-label fw-semibold text-dark">
            Correo electrónico *
          </label>
          <input
            id="cf-correo"
            type="email"
            name="correo"
            className="form-control input-cristal"
            value={datos.correo}
            onChange={manejarCambio}
            maxLength={REGLAS_VALIDACION_CONTACTO.maxCorreo}
            required
            autoComplete="email"
          />
        </div>
        <div className="col-md-6">
          <label htmlFor="cf-telefono" className="form-label fw-semibold text-dark">
            Teléfono *
          </label>
          <input
            id="cf-telefono"
            type="tel"
            name="telefono"
            className="form-control input-cristal"
            value={datos.telefono}
            onChange={manejarCambio}
            maxLength={REGLAS_VALIDACION_CONTACTO.maxTelefono}
            minLength={REGLAS_VALIDACION_CONTACTO.minTelefono}
            required
            autoComplete="tel"
          />
        </div>
        <div className="col-12">
          <label htmlFor="cf-tipo" className="form-label fw-semibold text-dark">
            ¿Qué equipo te interesa?
          </label>
          <select
            id="cf-tipo"
            name="tipo_equipo"
            className="form-select input-cristal"
            value={datos.tipo_equipo}
            onChange={manejarCambio}
          >
            <option value="">{TEXTOS_CONTACTO.placeholderSelector}</option>
            {TIPOS_EQUIPO.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12">
          <label htmlFor="cf-mensaje" className="form-label fw-semibold text-dark">
            Cuéntanos de tu proyecto
          </label>
          <textarea
            id="cf-mensaje"
            name="mensaje"
            rows={REGLAS_VALIDACION_CONTACTO.filasMensaje}
            className="form-control input-cristal"
            value={datos.mensaje}
            onChange={manejarCambio}
            maxLength={REGLAS_VALIDACION_CONTACTO.maxMensaje}
            placeholder={TEXTOS_CONTACTO.placeholderMensaje}
          />
        </div>

        {estado === 'error' && (
          <div className="col-12">
            <div className="alerta-cristal-error p-3 d-flex align-items-start gap-2">
              <AlertTriangle size={20} className="flex-shrink-0 mt-1" />
              <span>{mensajeError}</span>
            </div>
          </div>
        )}

        <div className="col-12">
          <button
            type="submit"
            disabled={estado === 'enviando'}
            className="btn btn-verde-esmeralda btn-lg rounded-pill px-5 d-inline-flex align-items-center gap-2"
          >
            {estado === 'enviando' ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <Send size={18} strokeWidth={2} />
            )}
            <span>
              {estado === 'enviando'
                ? TEXTOS_CONTACTO.botonEnviando
                : TEXTOS_CONTACTO.botonEnviar}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
