// Contenido interno de los 4 pasos y pantalla de éxito del Asistente de Ingeniería Luxman.
import {
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Phone,
  SendHorizontal,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { DATOS_CONTACTO } from '../parametros/parametrosCatalogoYSectores';
import {
  OPCIONES_SECTOR_CHAT,
  SUBSECTORES_OTROS_CHAT,
  OPCIONES_EQUIPO_CHAT,
  CAPACIDADES_RAPIDAS,
  FONDOS_SUGERIDOS,
} from '../parametros/parametrosAsistenteCotizacion';
import {
  formatearTelefonoMx,
  construirTextoWhatsappSolicitud,
} from './helpersLanding';

export default function PasosAsistenteCotizacion({
  paso,
  setPaso,
  datosChat,
  setDatosChat,
  estadoEnvio,
  errorEnvio,
  etiquetaReferencia,
  folioCreado,
  resumenGuiadoPaso3,
  otrosDesplegado,
  mostrarSubsectoresOtros,
  setMostrarSubsectoresOtros,
  sugerenciasProducto,
  sugerenciasTermicas,
  avisoPaso3,
  inputPersonalizadoRef,
  seleccionarCapacidadRapida,
  activarCapacidadPersonalizada,
  manejarCambioLitrosPersonalizados,
  avanzarPaso3,
  alEnviarSolicitud,
  alReiniciar,
}) {
  if (estadoEnvio === 'exito') {
    const textoWhatsapp = construirTextoWhatsappSolicitud(datosChat, etiquetaReferencia);

    return (
      <div className="lx-chat-success-wrap">
        <div className="lx-chat-success">
          <div className="lx-chat-success-head">
            <div className="lx-chat-success-title">
              <CheckCircle2 size={20} className="lx-chat-success-icon" />
              <span>Solicitud registrada correctamente</span>
            </div>
            {etiquetaReferencia && (
              <span className="lx-chat-folio-badge">{etiquetaReferencia}</span>
            )}
          </div>

          <div className="lx-chat-success-table">
            {folioCreado && (
              <div>
                <span>Folio de seguimiento</span>
                <strong className="lx-chat-folio-inline">{folioCreado}</strong>
              </div>
            )}
            <div>
              <span>Contacto</span>
              <strong>
                {datosChat.nombre}
                {datosChat.empresa ? ` — ${datosChat.empresa}` : ''}
              </strong>
            </div>
            <div>
              <span>Requerimiento</span>
              <strong>
                {datosChat.sector} · {datosChat.tipo_equipo} ({datosChat.capacidad_litros})
              </strong>
            </div>
            <div>
              <span>Fondo / Proceso</span>
              <strong>
                Fondo {datosChat.tipo_fondo}
                {resumenGuiadoPaso3 ? ` · ${resumenGuiadoPaso3}` : ''}
              </strong>
            </div>
            <div>
              <span>Datos de respuesta</span>
              <strong>
                +52 {datosChat.telefono} · {datosChat.correo}
              </strong>
            </div>
          </div>

          <div className="lx-chat-actions-end">
            <a
              href={`https://wa.me/${DATOS_CONTACTO.whatsapp_numero.replace(/\D/g, '')}?text=${textoWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="lx-btn-whatsapp"
            >
              <Phone size={15} />
              <span>Abrir WhatsApp directo</span>
            </a>
            <button
              type="button"
              onClick={alReiniciar}
              className="lx-btn-outline-lightmode"
            >
              <RotateCcw size={14} />
              <span>Nueva solicitud</span>
            </button>
          </div>
        </div>

        <p className="lx-chat-success-bottom-note">
          Gracias por enviar tu solicitud, nuestro equipo se pondrá en contacto contigo vía
          correo electrónico o, si lo deseas, puedes ponerte en contacto vía WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <>
      {paso === 1 && (
        <div className="lx-chat-stage">
          <div className="lx-chat-question">1. Selecciona el sector industrial</div>
          <div className="lx-chat-grid lx-chat-grid-spacious">
            {OPCIONES_SECTOR_CHAT.map((sec) => {
              const esOpcionOtros = sec === 'Otros';
              const estaActivo = esOpcionOtros
                ? otrosDesplegado
                : datosChat.sector === sec && !mostrarSubsectoresOtros;

              return (
                <button
                  key={sec}
                  type="button"
                  className={`lx-chat-choice ${estaActivo ? 'activo' : ''}`}
                  onClick={() => {
                    if (esOpcionOtros) {
                      setMostrarSubsectoresOtros(true);
                      if (!SUBSECTORES_OTROS_CHAT.includes(datosChat.sector)) {
                        setDatosChat((prev) => ({ ...prev, sector: '' }));
                      }
                      return;
                    }
                    setMostrarSubsectoresOtros(false);
                    setDatosChat((prev) => ({ ...prev, sector: sec }));
                    setPaso(2);
                  }}
                >
                  <span>{sec}</span>
                  <ChevronRight size={15} />
                </button>
              );
            })}
          </div>

          {otrosDesplegado && (
            <div className="lx-subsector-box">
              <div className="lx-subsector-label">Selecciona el sector específico:</div>
              <div className="lx-subsector-chips">
                {SUBSECTORES_OTROS_CHAT.map((subsec) => (
                  <button
                    key={subsec}
                    type="button"
                    className={`lx-subsector-chip ${
                      datosChat.sector === subsec ? 'activo' : ''
                    }`}
                    onClick={() => {
                      setMostrarSubsectoresOtros(true);
                      setDatosChat((prev) => ({ ...prev, sector: subsec }));
                      setPaso(2);
                    }}
                  >
                    <span>{subsec}</span>
                    <ChevronRight size={14} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {paso === 2 && (
        <div className="lx-chat-stage">
          <div className="lx-chat-question">2. Selecciona el tipo de equipo requerido</div>
          <div className="lx-chat-grid lx-chat-grid-spacious">
            {OPCIONES_EQUIPO_CHAT.map((eq) => (
              <button
                key={eq}
                type="button"
                className={`lx-chat-choice ${datosChat.tipo_equipo === eq ? 'activo' : ''}`}
                onClick={() => {
                  setDatosChat((prev) => ({ ...prev, tipo_equipo: eq }));
                  setPaso(3);
                }}
              >
                <span>{eq}</span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
        </div>
      )}

      {paso === 3 && (
        <form onSubmit={avanzarPaso3} className="lx-chat-stage">
          <div className="lx-chat-question">
            3. Capacidad aproximada en litros y detalles del proceso
          </div>

          <div className="lx-cap-presets">
            {CAPACIDADES_RAPIDAS.map((cap) => (
              <button
                key={cap}
                type="button"
                onClick={() => seleccionarCapacidadRapida(cap)}
                className={`lx-cap-btn ${
                  !datosChat.es_capacidad_personalizada && datosChat.capacidad_litros === cap
                    ? 'activo'
                    : ''
                }`}
              >
                {cap}
              </button>
            ))}
            <button
              type="button"
              onClick={activarCapacidadPersonalizada}
              className={`lx-cap-btn lx-cap-btn-custom ${
                datosChat.es_capacidad_personalizada ? 'activo' : ''
              }`}
            >
              Personalizado
            </button>

            {datosChat.es_capacidad_personalizada && (
              <div className="lx-custom-cap-inline">
                <input
                  ref={inputPersonalizadoRef}
                  type="text"
                  inputMode="numeric"
                  maxLength={7}
                  placeholder="Litros (ej. 3500)"
                  className="form-control lx-field-input lx-custom-cap-input"
                  value={datosChat.litros_personalizados}
                  onChange={manejarCambioLitrosPersonalizados}
                />
                <span className="lx-custom-cap-suffix">L</span>
              </div>
            )}
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label className="lx-field-label">Capacidad requerida *</label>
              <input
                type="text"
                readOnly
                tabIndex={-1}
                placeholder="Selecciona una opción arriba"
                className="form-control lx-field-input lx-field-readonly"
                value={datosChat.capacidad_litros}
              />
            </div>
            <div className="col-sm-6">
              <label className="lx-field-label">Tipo de fondo</label>
              <select
                className="form-select lx-field-input"
                value={datosChat.tipo_fondo}
                onChange={(e) =>
                  setDatosChat((prev) => ({ ...prev, tipo_fondo: e.target.value }))
                }
              >
                {FONDOS_SUGERIDOS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lx-guided-field mb-3">
            <label className="lx-field-label">Producto a procesar</label>
            <div className="lx-suggest-chips">
              {sugerenciasProducto.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() =>
                    setDatosChat((prev) => ({ ...prev, producto_procesar: sug }))
                  }
                  className={`lx-suggest-chip ${
                    datosChat.producto_procesar === sug ? 'activo' : ''
                  }`}
                >
                  {sug}
                </button>
              ))}
            </div>
            <input
              type="text"
              maxLength={250}
              placeholder="Selecciona una sugerencia o escribe el producto"
              className="form-control lx-field-input"
              value={datosChat.producto_procesar}
              onChange={(e) =>
                setDatosChat((prev) => ({ ...prev, producto_procesar: e.target.value }))
              }
            />
          </div>

          <div className="lx-guided-field mb-2">
            <label className="lx-field-label">Condiciones térmicas</label>
            <div className="lx-suggest-chips">
              {sugerenciasTermicas.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() =>
                    setDatosChat((prev) => ({ ...prev, condiciones_termicas: term }))
                  }
                  className={`lx-suggest-chip ${
                    datosChat.condiciones_termicas === term ? 'activo' : ''
                  }`}
                >
                  {term}
                </button>
              ))}
            </div>
            <input
              type="text"
              maxLength={250}
              placeholder="Selecciona una condición térmica o escríbela"
              className="form-control lx-field-input"
              value={datosChat.condiciones_termicas}
              onChange={(e) =>
                setDatosChat((prev) => ({ ...prev, condiciones_termicas: e.target.value }))
              }
            />
          </div>

          {avisoPaso3 && (
            <div className="lx-error-inline mb-2">
              <AlertTriangle size={16} className="flex-shrink-0 mt-1" />
              <span>{avisoPaso3}</span>
            </div>
          )}

          <div className="lx-chat-stage-footer">
            <button type="submit" className="lx-btn-navy">
              <span>Continuar</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </form>
      )}

      {paso === 4 && (
        <form onSubmit={alEnviarSolicitud} className="lx-chat-stage">
          <div className="lx-chat-question">4. Datos de contacto empresarial</div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label className="lx-field-label">Nombre *</label>
              <input
                type="text"
                required
                maxLength={150}
                placeholder="Nombre y apellido"
                className="form-control lx-field-input"
                value={datosChat.nombre}
                onChange={(e) =>
                  setDatosChat((prev) => ({ ...prev, nombre: e.target.value }))
                }
              />
            </div>
            <div className="col-sm-6">
              <label className="lx-field-label">Empresa</label>
              <input
                type="text"
                maxLength={150}
                placeholder="Razón social o empresa"
                className="form-control lx-field-input"
                value={datosChat.empresa}
                onChange={(e) =>
                  setDatosChat((prev) => ({ ...prev, empresa: e.target.value }))
                }
              />
            </div>
            <div className="col-sm-6">
              <label className="lx-field-label">Teléfono *</label>
              <div className="input-group lx-phone-group">
                <span className="input-group-text lx-phone-prefix">🇲🇽 +52</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{2} [0-9]{4} [0-9]{4}"
                  required
                  minLength={12}
                  maxLength={12}
                  placeholder="55 1234 5678"
                  className="form-control lx-field-input"
                  value={datosChat.telefono}
                  onChange={(e) => {
                    const formateado = formatearTelefonoMx(e.target.value);
                    setDatosChat((prev) => ({ ...prev, telefono: formateado }));
                  }}
                  onPaste={(e) => {
                    const pegado = e.clipboardData?.getData('text');
                    if (pegado) {
                      e.preventDefault();
                      setDatosChat((prev) => ({
                        ...prev,
                        telefono: formatearTelefonoMx(pegado),
                      }));
                    }
                  }}
                />
              </div>
            </div>
            <div className="col-sm-6">
              <label className="lx-field-label">Correo electrónico *</label>
              <input
                type="email"
                required
                maxLength={150}
                placeholder="correo@empresa.com"
                className="form-control lx-field-input"
                value={datosChat.correo}
                onChange={(e) =>
                  setDatosChat((prev) => ({ ...prev, correo: e.target.value }))
                }
              />
            </div>
          </div>

          {errorEnvio && (
            <div className="lx-error-inline mb-3">
              <AlertTriangle size={16} className="flex-shrink-0 mt-1" />
              <span>{errorEnvio}</span>
            </div>
          )}

          <div className="lx-chat-stage-footer">
            <button
              type="submit"
              disabled={estadoEnvio === 'enviando'}
              className="lx-btn-navy"
            >
              {estadoEnvio === 'enviando' ? (
                <>
                  <Loader2 size={15} className="spin" />
                  <span>Enviando...</span>
                </>
              ) : (
                <>
                  <SendHorizontal size={15} />
                  <span>Enviar solicitud</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
