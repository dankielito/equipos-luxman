// Modal 1 de Solicitudes Clientes: Redacción SMTP en 2 pestañas (Mensaje + PDF obligatorio).
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
  FileText,
  Paperclip,
  ExternalLink,
  Upload,
  Search,
} from 'lucide-react';
import { FIRMA_INSTITUCIONAL_CORREO } from '../parametros/parametrosPanelRaul';

export default function ModalRedactarCorreoSolicitud({
  modalCorreo,
  setModalCorreo,
  pestanaModalCorreo,
  setPestanaModalCorreo,
  modoAdjuntoPdf,
  setModoAdjuntoPdf,
  historialMemebretes,
  memebretesFiltrados,
  cargandoMemebretes,
  busquedaMembrete,
  setBusquedaMembrete,
  idMembreteSeleccionado,
  setIdMembreteSeleccionado,
  archivoPdfSubido,
  manejarSeleccionArchivoPdf,
  pdfAdjuntoListo,
  formularioCorreoListo,
  previsualizarPdfAdjunto,
  enviandoCorreo,
  errorModalCorreo,
  setErrorModalCorreo,
  cerrarModalRedactarCorreo,
  enviarCorreoSmtp,
}) {
  if (!modalCorreo) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.58)' }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <form onSubmit={enviarCorreoSmtp} className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-dark text-white">
            <div>
              <h5 className="modal-title fw-bold mb-0">Redactar Correo al Cliente</h5>
              <small className="text-white-50">
                Envío directo mediante SMTP oficial de Equipos Inoxidables Luxman con cotización
                PDF adjunta
              </small>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              disabled={enviandoCorreo}
              onClick={cerrarModalRedactarCorreo}
            />
          </div>

          <div className="modal-body p-4">
            <ul className="nav nav-tabs mb-4" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestanaModalCorreo === 'mensaje'}
                  onClick={() => setPestanaModalCorreo('mensaje')}
                  className={`nav-link fw-semibold d-inline-flex align-items-center gap-2 ${
                    pestanaModalCorreo === 'mensaje' ? 'active text-dark' : 'text-secondary'
                  }`}
                >
                  <Mail size={15} />
                  <span>Redactar Mensaje</span>
                  {modalCorreo.asunto.trim() && modalCorreo.cuerpo.trim() && (
                    <span className="badge rounded-pill text-bg-success">✓</span>
                  )}
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestanaModalCorreo === 'pdf'}
                  onClick={() => setPestanaModalCorreo('pdf')}
                  className={`nav-link fw-semibold d-inline-flex align-items-center gap-2 ${
                    pestanaModalCorreo === 'pdf' ? 'active text-dark' : 'text-secondary'
                  }`}
                >
                  <Paperclip size={15} />
                  <span>Adjuntar PDF (Obligatorio)</span>
                  {pdfAdjuntoListo ? (
                    <span className="badge text-bg-success">✓ Listo</span>
                  ) : (
                    <span className="badge text-bg-warning text-dark">Falta adjuntar</span>
                  )}
                </button>
              </li>
            </ul>

            {pestanaModalCorreo === 'mensaje' ? (
              <div>
                <div className="mb-3">
                  <label className="form-label fw-semibold small text-secondary mb-1">
                    Para (destinatario)
                  </label>
                  <input
                    type="text"
                    readOnly
                    className="form-control form-control-sm bg-light fw-semibold"
                    value={`${modalCorreo.solicitud.nombre}${
                      modalCorreo.solicitud.empresa
                        ? ` (${modalCorreo.solicitud.empresa})`
                        : ''
                    } <${modalCorreo.solicitud.correo}>`}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small text-dark mb-1">
                    Asunto <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    className="form-control"
                    value={modalCorreo.asunto}
                    onChange={(e) =>
                      setModalCorreo((prev) => ({ ...prev, asunto: e.target.value }))
                    }
                    placeholder="Seguimiento a tu cotización — Equipos Inoxidables Luxman"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small text-dark mb-1">
                    Mensaje para el cliente <span className="text-danger">*</span>
                  </label>
                  <textarea
                    rows={5}
                    required
                    maxLength={8000}
                    className="form-control"
                    placeholder="Escribe aquí únicamente el cuerpo del mensaje para el cliente..."
                    value={modalCorreo.cuerpo}
                    onChange={(e) =>
                      setModalCorreo((prev) => ({ ...prev, cuerpo: e.target.value }))
                    }
                  />
                </div>

                <div className="p-3 rounded-3 bg-light border small">
                  <div
                    className="text-uppercase fw-bold text-secondary mb-1"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}
                  >
                    Firma institucional automática (se agrega al final del correo)
                  </div>
                  <div className="text-dark" style={{ lineHeight: 1.55 }}>
                    <div>Atte:</div>
                    <div className="fw-bold">{FIRMA_INSTITUCIONAL_CORREO.responsable}</div>
                    <div>{FIRMA_INSTITUCIONAL_CORREO.empresa}</div>
                    <div className="text-primary fw-semibold">
                      {FIRMA_INSTITUCIONAL_CORREO.whatsapp}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="row g-2 mb-3">
                  <div className="col-sm-6">
                    <button
                      type="button"
                      onClick={() => {
                        setModoAdjuntoPdf('historial');
                        setErrorModalCorreo('');
                      }}
                      className={`btn w-100 text-start p-3 border rounded-3 d-flex align-items-start gap-2 ${
                        modoAdjuntoPdf === 'historial'
                          ? 'border-primary bg-primary-subtle text-dark'
                          : 'bg-white border-secondary-subtle text-secondary'
                      }`}
                    >
                      <FileText size={18} className="mt-1 flex-shrink-0 text-primary" />
                      <div>
                        <div className="fw-bold small text-dark">
                          Seleccionar del Historial (MongoDB)
                        </div>
                        <div style={{ fontSize: '0.76rem' }}>
                          Cotizaciones ya generadas en Membretes Ejecutivos
                        </div>
                      </div>
                    </button>
                  </div>

                  <div className="col-sm-6">
                    <button
                      type="button"
                      onClick={() => {
                        setModoAdjuntoPdf('subir');
                        setErrorModalCorreo('');
                      }}
                      className={`btn w-100 text-start p-3 border rounded-3 d-flex align-items-start gap-2 ${
                        modoAdjuntoPdf === 'subir'
                          ? 'border-primary bg-primary-subtle text-dark'
                          : 'bg-white border-secondary-subtle text-secondary'
                      }`}
                    >
                      <Upload size={18} className="mt-1 flex-shrink-0 text-primary" />
                      <div>
                        <div className="fw-bold small text-dark">Subir PDF desde equipo</div>
                        <div style={{ fontSize: '0.76rem' }}>
                          Carga un archivo .pdf y lo guarda también en el historial
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {modoAdjuntoPdf === 'historial' ? (
                  <div className="p-3 rounded-3 bg-light border">
                    <label className="form-label fw-semibold small text-dark mb-2">
                      Buscar y elegir cotización PDF de MongoDB{' '}
                      <span className="text-danger">*</span>
                    </label>

                    <div className="input-group input-group-sm mb-2">
                      <span className="input-group-text bg-white">
                        <Search size={14} />
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Filtrar por folio (ej. MEM-00001) o nombre del cliente..."
                        value={busquedaMembrete}
                        onChange={(e) => setBusquedaMembrete(e.target.value)}
                      />
                    </div>

                    {cargandoMemebretes ? (
                      <div className="text-secondary small py-2">
                        Consultando historial de cotizaciones en MongoDB...
                      </div>
                    ) : historialMemebretes.length === 0 ? (
                      <div className="alert alert-warning py-2 small mb-0">
                        Aún no hay cotizaciones guardadas en el Generador de Membretes. Puedes
                        usar la opción <strong>Subir PDF desde equipo</strong>.
                      </div>
                    ) : (
                      <select
                        className="form-select"
                        value={idMembreteSeleccionado}
                        onChange={(e) => {
                          setIdMembreteSeleccionado(e.target.value);
                          setErrorModalCorreo('');
                        }}
                      >
                        <option value="">
                          — Selecciona una cotización PDF ({memebretesFiltrados.length}{' '}
                          disponibles) —
                        </option>
                        {memebretesFiltrados.map((m) => {
                          const codigo = `MEM-${String(m.numero_folio || 1).padStart(5, '0')}`;
                          const fechaTexto = m.fecha_creacion
                            ? new Date(m.fecha_creacion).toLocaleDateString('es-MX')
                            : '';
                          return (
                            <option key={m.id_documento} value={m.id_documento}>
                              {codigo} — {m.nombre_cliente || 'Cliente'} ({fechaTexto})
                            </option>
                          );
                        })}
                      </select>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-3 bg-light border">
                    <label className="form-label fw-semibold small text-dark mb-2">
                      Seleccionar archivo PDF desde tu computadora{' '}
                      <span className="text-danger">*</span>
                    </label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={manejarSeleccionArchivoPdf}
                      className="form-control"
                    />
                    {archivoPdfSubido && (
                      <div className="mt-2 small text-success fw-semibold d-flex align-items-center gap-2">
                        <CheckCircle2 size={15} />
                        <span>
                          {archivoPdfSubido.name} (
                          {(archivoPdfSubido.size / 1024).toFixed(1)} KB) listo para adjuntar y
                          archivar en MongoDB.
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {pdfAdjuntoListo && (
                  <div className="mt-3 p-3 rounded-3 border bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div className="small text-dark d-flex align-items-center gap-2">
                      <CheckCircle2 size={17} className="text-success flex-shrink-0" />
                      <span>
                        Documento PDF listo para enviarse como archivo adjunto al cliente.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={previsualizarPdfAdjunto}
                      className="btn btn-outline-dark btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                    >
                      <ExternalLink size={14} />
                      <span>Previsualizar PDF</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {errorModalCorreo && (
              <div className="alert alert-danger py-2 small mt-3 mb-0 d-flex align-items-center gap-2">
                <AlertTriangle size={16} className="flex-shrink-0" />
                <span>{errorModalCorreo}</span>
              </div>
            )}
          </div>

          <div className="modal-footer bg-light d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="small text-secondary">
              {!pdfAdjuntoListo ? (
                <span>Falta adjuntar el PDF obligatorio en la pestaña 2.</span>
              ) : !modalCorreo.asunto.trim() || !modalCorreo.cuerpo.trim() ? (
                <span>Completa asunto y mensaje en la pestaña 1.</span>
              ) : (
                <span className="text-success fw-semibold">
                  Mensaje y cotización PDF listos para envío.
                </span>
              )}
            </div>

            <div className="d-flex align-items-center gap-2 ms-auto">
              <button
                type="button"
                disabled={enviandoCorreo}
                onClick={cerrarModalRedactarCorreo}
                className="btn btn-outline-secondary btn-sm px-3"
              >
                Cancelar
              </button>

              {pestanaModalCorreo === 'mensaje' && !pdfAdjuntoListo && (
                <button
                  type="button"
                  onClick={() => setPestanaModalCorreo('pdf')}
                  className="btn btn-outline-primary btn-sm px-3 fw-semibold d-inline-flex align-items-center gap-1"
                >
                  <Paperclip size={14} />
                  <span>Adjuntar PDF →</span>
                </button>
              )}

              <button
                type="submit"
                disabled={enviandoCorreo || !formularioCorreoListo}
                className="btn btn-primary btn-sm px-4 fw-semibold d-inline-flex align-items-center gap-2"
              >
                {enviandoCorreo ? (
                  <>
                    <Loader2 size={15} className="mb-spinner" />
                    <span>Enviando correo...</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Enviar correo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
