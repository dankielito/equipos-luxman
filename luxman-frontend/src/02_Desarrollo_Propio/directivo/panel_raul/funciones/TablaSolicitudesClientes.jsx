// Tabla de prospectos y solicitudes recibidas desde la Landing Page y su papelera.
import { AlertCircle, CheckCircle2, Mail, RotateCcw, Trash2 } from 'lucide-react';
import { obtenerEstadoSolicitud } from './helpersPanelRaul';

export default function TablaSolicitudesClientes({
  cargando,
  visibles,
  filtro,
  procesandoIdPapelera,
  abrirModalRedactarCorreo,
  abrirModalAprobacion,
  setSolicitudARechazar,
  enviarSolicitudAPapelera,
  restaurarSolicitudDePapelera,
  setModalEliminarSolicitud,
}) {
  return (
    <div className="card shadow-sm">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 small">
          <thead className="table-dark">
            <tr>
              <th>Folio</th>
              <th>Fecha</th>
              <th>Nombre</th>
              <th>Empresa</th>
              <th>Contacto</th>
              <th>Equipo</th>
              <th style={{ minWidth: '210px' }}>Mensaje</th>
              <th>Estado</th>
              <th className="text-end">Flujo Comercial</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan="9" className="text-center text-secondary py-4">
                  Cargando solicitudes...
                </td>
              </tr>
            )}
            {!cargando &&
              visibles.map((s) => {
                const estado = obtenerEstadoSolicitud(s);
                const folioFila = s.folio || s.folio_proyecto || '';
                return (
                  <tr key={s.id_solicitud}>
                    <td className="text-nowrap">
                      {folioFila ? (
                        <span className="badge text-bg-dark font-monospace">{folioFila}</span>
                      ) : (
                        <span className="text-secondary">#{s.id_solicitud}</span>
                      )}
                    </td>
                    <td className="text-nowrap">
                      <div>
                        {new Date(
                          s.fecha_creacion?.endsWith('Z')
                            ? s.fecha_creacion
                            : `${s.fecha_creacion}Z`
                        ).toLocaleString('es-MX', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </div>
                      {filtro === 'papelera' && s.fecha_eliminacion && (
                        <div className="text-danger" style={{ fontSize: '0.72rem' }}>
                          En papelera:{' '}
                          {new Date(s.fecha_eliminacion).toLocaleString('es-MX', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </div>
                      )}
                    </td>
                    <td className="fw-semibold text-dark">{s.nombre}</td>
                    <td>{s.empresa || <span className="text-secondary">—</span>}</td>
                    <td>
                      <a href={`mailto:${s.correo}`} className="d-block text-break">
                        {s.correo}
                      </a>
                      <a href={`tel:${s.telefono}`}>{s.telefono}</a>
                    </td>
                    <td>
                      <div>{s.tipo_equipo || <span className="text-secondary">—</span>}</div>
                      {s.sector && (
                        <span className="badge text-bg-light border text-secondary mt-1">
                          {s.sector}
                        </span>
                      )}
                    </td>
                    <td style={{ whiteSpace: 'pre-wrap', maxWidth: '280px' }}>
                      {s.mensaje || <span className="text-secondary">—</span>}
                    </td>
                    <td className="text-nowrap">
                      <div className="d-flex flex-column align-items-start gap-1">
                        {estado === 'APROBADA' && (
                          <span className="badge text-bg-success">Aprobada</span>
                        )}
                        {estado === 'RECHAZADA' && (
                          <span className="badge text-bg-danger">Rechazada</span>
                        )}
                        {estado === 'PENDIENTE' && (
                          <span className="badge text-bg-warning text-dark">Pendiente</span>
                        )}
                        {s.correo_cotizacion_enviado && (
                          <span className="badge bg-info-subtle text-info-emphasis border border-info-subtle">
                            Cotización enviada
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="text-end">
                      {filtro === 'papelera' ? (
                        <div className="d-inline-flex flex-wrap justify-content-end gap-1">
                          <button
                            type="button"
                            disabled={procesandoIdPapelera === s.id_solicitud}
                            onClick={() => restaurarSolicitudDePapelera(s)}
                            className="btn btn-outline-success btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                          >
                            <RotateCcw size={14} />
                            <span>Restaurar</span>
                          </button>
                          <button
                            type="button"
                            disabled={procesandoIdPapelera === s.id_solicitud}
                            onClick={() =>
                              setModalEliminarSolicitud({ modo: 'una', solicitud: s })
                            }
                            className="btn btn-danger btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                          >
                            <Trash2 size={14} />
                            <span>Eliminar definitivamente</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="d-inline-flex flex-wrap justify-content-end gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                abrirModalRedactarCorreo(s, {
                                  precargarFolio: estado === 'APROBADA' && Boolean(folioFila),
                                  folio: folioFila,
                                  motivoRechazo: estado === 'RECHAZADA',
                                })
                              }
                              className="btn btn-outline-primary btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                            >
                              <Mail size={14} />
                              <span>
                                {estado === 'APROBADA' && folioFila
                                  ? 'Redactar correo (Folio)'
                                  : 'Redactar correo'}
                              </span>
                            </button>

                            {estado !== 'APROBADA' &&
                              (s.correo_cotizacion_enviado ? (
                                <button
                                  type="button"
                                  onClick={() => abrirModalAprobacion(s)}
                                  className="btn btn-success btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                                >
                                  <CheckCircle2 size={14} />
                                  <span>Aceptar</span>
                                </button>
                              ) : (
                                <span
                                  className="d-inline-block"
                                  title="Envía primero el correo con la cotización PDF"
                                  style={{ cursor: 'not-allowed' }}
                                >
                                  <button
                                    type="button"
                                    disabled
                                    aria-disabled="true"
                                    className="btn btn-success btn-sm fw-semibold d-inline-flex align-items-center gap-1 opacity-50"
                                    style={{ pointerEvents: 'none' }}
                                  >
                                    <CheckCircle2 size={14} />
                                    <span>Aceptar</span>
                                  </button>
                                </span>
                              ))}

                            {estado === 'PENDIENTE' && (
                              <button
                                type="button"
                                onClick={() => setSolicitudARechazar(s)}
                                className="btn btn-outline-danger btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                              >
                                <AlertCircle size={14} />
                                <span>Rechazar</span>
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={procesandoIdPapelera === s.id_solicitud}
                              onClick={() => enviarSolicitudAPapelera(s)}
                              className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                              title="Enviar solicitud a la papelera"
                            >
                              <Trash2 size={14} />
                              <span>Borrar</span>
                            </button>
                          </div>
                          {estado !== 'APROBADA' && !s.correo_cotizacion_enviado && (
                            <div
                              className="text-secondary mt-1"
                              style={{ fontSize: '0.72rem' }}
                            >
                              Envía primero el correo con la cotización PDF
                            </div>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            {!cargando && visibles.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center text-secondary py-4">
                  {filtro === 'papelera'
                    ? 'La papelera de solicitudes está vacía.'
                    : 'No hay solicitudes registradas en este filtro.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
