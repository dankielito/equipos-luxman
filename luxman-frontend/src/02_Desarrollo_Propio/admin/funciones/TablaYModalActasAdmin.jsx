// Tabla de actas activas/en papelera y modal de borrado definitivo exclusivo de TI.
import { Trash2, RotateCcw, Eye, FileDown } from 'lucide-react';
import { formatearFechaHora } from './helpersAdmin';

export default function TablaYModalActasAdmin({
  cargando,
  pestana,
  listaActual,
  procesandoId,
  descargandoPdfId,
  abrirODescargarPdf,
  enviarAPapelera,
  restaurarDePapelera,
  actaAEliminarDefinitivo,
  setActaAEliminarDefinitivo,
  eliminandoDefinitivo,
  confirmarEliminacionDefinitiva,
}) {
  return (
    <>
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Folio Proyecto / Acta</th>
                <th>Cliente</th>
                <th>Equipo</th>
                <th>Nombre del Receptor</th>
                <th>Fecha</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={6} className="text-center text-secondary py-4">
                    Consultando actas de entrega en PostgreSQL...
                  </td>
                </tr>
              ) : listaActual.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-secondary py-4">
                    {pestana === 'activas'
                      ? 'No hay actas de entrega activas registradas.'
                      : 'La Papelera de Reciclaje de actas está vacía.'}
                  </td>
                </tr>
              ) : (
                listaActual.map((acta) => {
                  const enProceso = procesandoId === acta.id_acta;
                  const descargandoEstePdf = descargandoPdfId === acta.id_acta;

                  return (
                    <tr key={acta.id_acta}>
                      <td className="text-nowrap">
                        <div className="mb-1">
                          <span className="badge text-bg-dark font-monospace">
                            {acta.folio_proyecto || `PROY-${acta.id_proyecto || 'S/N'}`}
                          </span>
                        </div>
                        <div className="text-secondary font-monospace" style={{ fontSize: '0.75rem' }}>
                          {acta.codigo_folio}
                        </div>
                      </td>
                      <td className="fw-semibold text-dark">
                        {acta.nombre_cliente || 'Sin cliente asignado'}
                      </td>
                      <td>{acta.nombre_proyecto || 'Equipo no especificado'}</td>
                      <td>
                        <div className="fw-semibold text-dark">{acta.nombre_receptor}</div>
                        {acta.puesto_receptor && (
                          <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                            {acta.puesto_receptor}
                          </div>
                        )}
                      </td>
                      <td className="text-nowrap text-secondary">
                        <div>{formatearFechaHora(acta.fecha_entrega)}</div>
                        {pestana === 'papelera' && acta.fecha_eliminacion && (
                          <div className="text-danger" style={{ fontSize: '0.73rem' }}>
                            En papelera: {formatearFechaHora(acta.fecha_eliminacion)}
                          </div>
                        )}
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="d-inline-flex flex-wrap justify-content-end gap-1">
                          {pestana === 'activas' ? (
                            <>
                              <button
                                type="button"
                                disabled={descargandoEstePdf || enProceso}
                                onClick={() => abrirODescargarPdf(acta, false)}
                                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                                title="Ver PDF del acta en una nueva pestaña"
                              >
                                <Eye size={14} />
                                <span>Ver PDF</span>
                              </button>
                              <button
                                type="button"
                                disabled={descargandoEstePdf || enProceso}
                                onClick={() => abrirODescargarPdf(acta, true)}
                                className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                                title="Descargar PDF del acta"
                              >
                                <FileDown size={14} />
                                <span>PDF</span>
                              </button>
                              <button
                                type="button"
                                disabled={enProceso}
                                onClick={() => enviarAPapelera(acta)}
                                className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                              >
                                <Trash2 size={14} />
                                <span>{enProceso ? 'Moviendo...' : 'Enviar a Papelera'}</span>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={descargandoEstePdf || enProceso}
                                onClick={() => abrirODescargarPdf(acta, false)}
                                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                                title="Ver PDF del acta"
                              >
                                <Eye size={14} />
                                <span>Ver PDF</span>
                              </button>
                              <button
                                type="button"
                                disabled={enProceso}
                                onClick={() => restaurarDePapelera(acta)}
                                className="btn btn-outline-success btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                              >
                                <RotateCcw size={14} />
                                <span>{enProceso ? 'Restaurando...' : 'Restaurar'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={enProceso}
                                onClick={() => setActaAEliminarDefinitivo(acta)}
                                className="btn btn-danger btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                              >
                                <Trash2 size={14} />
                                <span>Eliminar definitivamente</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {actaAEliminarDefinitivo && (
        <div
          className="lx-admin-modal-backdrop"
          onClick={() => !eliminandoDefinitivo && setActaAEliminarDefinitivo(null)}
        >
          <div
            className="card shadow-lg border-0 w-100"
            style={{ maxWidth: '460px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">Confirmar eliminación definitiva</span>
              <button
                type="button"
                className="btn-close btn-close-white"
                disabled={eliminandoDefinitivo}
                onClick={() => setActaAEliminarDefinitivo(null)}
              />
            </div>
            <div className="card-body p-4">
              <p className="mb-2 text-dark fw-semibold">
                ¿Deseas eliminar de forma permanente el acta{' '}
                <span className="font-monospace">{actaAEliminarDefinitivo.codigo_folio}</span>?
              </p>
              <div className="p-2 px-3 rounded bg-light border small text-secondary mb-3">
                <div>
                  <strong>Proyecto:</strong>{' '}
                  {actaAEliminarDefinitivo.folio_proyecto || '—'} —{' '}
                  {actaAEliminarDefinitivo.nombre_proyecto || '—'}
                </div>
                <div>
                  <strong>Cliente:</strong> {actaAEliminarDefinitivo.nombre_cliente || '—'}
                </div>
                <div>
                  <strong>Receptor:</strong> {actaAEliminarDefinitivo.nombre_receptor}
                </div>
              </div>
              <p className="text-danger small mb-0">
                Esta acción ejecuta un borrado físico en PostgreSQL y no se puede deshacer.
              </p>
            </div>
            <div className="card-footer bg-light d-flex justify-content-end gap-2">
              <button
                type="button"
                disabled={eliminandoDefinitivo}
                onClick={() => setActaAEliminarDefinitivo(null)}
                className="btn btn-outline-secondary btn-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminandoDefinitivo}
                onClick={confirmarEliminacionDefinitiva}
                className="btn btn-danger btn-sm fw-semibold"
              >
                {eliminandoDefinitivo ? 'Eliminando...' : 'Eliminar definitivamente'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
