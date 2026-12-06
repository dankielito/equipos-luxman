/**
 * Tabla de historial de actas de entrega firmadas en PostgreSQL y modal
 * de visualización completa del comprobante con su firma digital y descarga PDF.
 */
import { Eye, FileDown } from "lucide-react";
import { TEXTOS_ACTA_LOGISTICA } from "../parametros/parametrosActaLogistica";
import {
  tieneFirmaDigitalReal,
  formatearFechaHora,
} from "./helpersActaLogistica";

export function TablaHistorialActas({
  cargandoDatos,
  actas,
  idDescargandoPdf,
  setActaVistaFirma,
  descargarPdfActa,
}) {
  return (
    <div className="card shadow-sm border-0">
      <div className="card-body p-3 p-md-4">
        <div className="mb-3">
          <h5 className="fw-bold text-dark mb-0">{TEXTOS_ACTA_LOGISTICA.tituloHistorial}</h5>
          <small className="text-secondary">{TEXTOS_ACTA_LOGISTICA.subtituloHistorial}</small>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Folio Acta / Fecha</th>
                <th>Proyecto Entregado</th>
                <th>Cliente</th>
                <th>Recibió</th>
                <th>Observaciones</th>
                <th className="text-end">Firma Digital</th>
              </tr>
            </thead>
            <tbody>
              {cargandoDatos && (
                <tr>
                  <td colSpan="6" className="text-center text-secondary py-4">
                    Cargando historial de actas...
                  </td>
                </tr>
              )}

              {!cargandoDatos &&
                actas.map((acta) => (
                  <tr key={acta.id_acta}>
                    <td className="text-nowrap">
                      <div className="font-monospace fw-bold text-dark">
                        {acta.codigo_folio}
                      </div>
                      <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                        {formatearFechaHora(acta.fecha_entrega)}
                      </div>
                    </td>
                    <td>
                      {acta.folio_proyecto && (
                        <span className="badge text-bg-dark font-monospace me-1">
                          {acta.folio_proyecto}
                        </span>
                      )}
                      <span className="fw-semibold text-dark">
                        {acta.nombre_proyecto || "Proyecto desvinculado"}
                      </span>
                    </td>
                    <td>{acta.nombre_cliente || "—"}</td>
                    <td>
                      <div className="fw-semibold text-dark">{acta.nombre_receptor}</div>
                      {acta.puesto_receptor && (
                        <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                          {acta.puesto_receptor}
                        </div>
                      )}
                    </td>
                    <td style={{ maxWidth: "220px" }}>
                      <span className="text-secondary">
                        {acta.observaciones || "Sin observaciones"}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex align-items-center gap-2">
                        {tieneFirmaDigitalReal(acta.firma_base64) ? (
                          <img
                            src={acta.firma_base64}
                            alt={`Firma ${acta.codigo_folio}`}
                            className="border rounded bg-white"
                            style={{ height: "36px", width: "95px", objectFit: "contain" }}
                          />
                        ) : (
                          <span className="badge bg-light text-secondary border fw-medium px-2 py-1">
                            Sin firma digital
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setActaVistaFirma(acta)}
                          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                        >
                          <Eye size={14} />
                          <span>Ver</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => descargarPdfActa(acta)}
                          disabled={idDescargandoPdf === acta.id_acta}
                          className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                        >
                          <FileDown size={14} />
                          <span>PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!cargandoDatos && actas.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-secondary py-4">
                    Aún no hay actas de entrega registradas en la base de datos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ModalComprobanteActa({
  actaVistaFirma,
  setActaVistaFirma,
  idDescargandoPdf,
  descargarPdfActa,
}) {
  if (!actaVistaFirma) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.55)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-dark text-white">
            <div>
              <h5 className="modal-title fw-bold mb-0">
                Comprobante de Entrega • {actaVistaFirma.codigo_folio}
              </h5>
              <small className="text-white-50">
                {formatearFechaHora(actaVistaFirma.fecha_entrega)}
              </small>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={() => setActaVistaFirma(null)}
            />
          </div>
          <div className="modal-body p-4 small">
            <p className="mb-1">
              <strong>Proyecto:</strong> {actaVistaFirma.folio_proyecto || ""}{" "}
              {actaVistaFirma.nombre_proyecto || "—"}
            </p>
            <p className="mb-1">
              <strong>Cliente:</strong> {actaVistaFirma.nombre_cliente || "—"}
            </p>
            <p className="mb-1">
              <strong>Recibió:</strong> {actaVistaFirma.nombre_receptor}
              {actaVistaFirma.puesto_receptor ? ` (${actaVistaFirma.puesto_receptor})` : ""}
            </p>
            <p className="mb-3">
              <strong>Observaciones:</strong>{" "}
              {actaVistaFirma.observaciones || "Sin observaciones"}
            </p>

            <div className="fw-semibold text-dark mb-1">Firma digital registrada:</div>
            <div className="border rounded-3 bg-white p-2 text-center">
              {tieneFirmaDigitalReal(actaVistaFirma.firma_base64) ? (
                <img
                  src={actaVistaFirma.firma_base64}
                  alt="Firma de conformidad"
                  className="img-fluid"
                  style={{ maxHeight: "190px" }}
                />
              ) : (
                <div className="py-4">
                  <span className="badge bg-light text-secondary border fw-semibold px-3 py-2">
                    Sin firma digital
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="modal-footer bg-light">
            <button
              type="button"
              onClick={() => descargarPdfActa(actaVistaFirma)}
              disabled={idDescargandoPdf === actaVistaFirma.id_acta}
              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
            >
              <FileDown size={14} />
              <span>Descargar PDF de Acta</span>
            </button>
            <button
              type="button"
              onClick={() => setActaVistaFirma(null)}
              className="btn btn-dark btn-sm px-3"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
