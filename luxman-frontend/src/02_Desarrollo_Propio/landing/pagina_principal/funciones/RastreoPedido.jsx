// Módulo público de Seguimiento de Pedido por código de folio (5 etapas productivas).
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Clock,
  Calendar,
} from 'lucide-react';
import { ETAPAS_RASTREO } from '../parametros/parametrosCatalogoYSectores';
import { formatearFechaLargaMx } from './helpersLanding';

export default function RastreoPedido({
  inputFolioRef,
  folioBusqueda,
  setFolioBusqueda,
  buscandoFolio,
  resultadoRastreo,
  errorRastreo,
  esRastreoPendiente,
  esRastreoRechazado,
  indiceEtapaRastreo,
  consultarFolioRastreo,
}) {
  return (
    <section id="rastreo" className="lx-band-white">
      <div className="container">
        <div className="lx-tracking-wrap">
          <h2 className="lx-title-dark text-center mb-4">Seguimiento de Pedido</h2>

          <form onSubmit={consultarFolioRastreo} className="lx-tracking-bar">
            <input
              ref={inputFolioRef}
              type="text"
              maxLength={30}
              placeholder="Ingresa tu folio (ej. LUX-2026-036)"
              className="form-control lx-tracking-input"
              value={folioBusqueda}
              onChange={(e) => setFolioBusqueda(e.target.value.toUpperCase())}
            />
            <button
              type="submit"
              disabled={buscandoFolio}
              className="lx-btn-navy lx-tracking-submit"
            >
              {buscandoFolio ? (
                <>
                  <Loader2 size={15} className="spin" />
                  <span>Consultando...</span>
                </>
              ) : (
                <span>Consultar folio</span>
              )}
            </button>
          </form>

          {errorRastreo && (
            <div className="lx-error-inline lx-tracking-error mt-3">
              <AlertTriangle size={16} className="flex-shrink-0 mt-1" />
              <span>{errorRastreo}</span>
            </div>
          )}

          {resultadoRastreo && (
            <div className="lx-tracking-card mt-4">
              <div className="lx-tracking-card-head">
                <div>
                  <span className="lx-tracking-folio">{resultadoRastreo.folio}</span>
                  <h3 className="lx-tracking-project mb-0">{resultadoRastreo.nombre_proyecto}</h3>
                </div>

                {!esRastreoPendiente && !esRastreoRechazado && (
                  <div className="lx-tracking-date">
                    <span className="lx-meta-heading d-block">Fecha compromiso de entrega</span>
                    <strong className="d-inline-flex align-items-center gap-1">
                      <Calendar size={15} />
                      <span>
                        {formatearFechaLargaMx(resultadoRastreo.fecha_compromiso_entrega)}
                      </span>
                    </strong>
                  </div>
                )}
              </div>

              {esRastreoPendiente ? (
                <div className="lx-tracking-status-box pendiente">
                  <Clock size={18} className="flex-shrink-0" />
                  <span>
                    Solicitud pendiente — Por favor espere, nuestro equipo se pondrá en contacto
                    contigo.
                  </span>
                </div>
              ) : esRastreoRechazado ? (
                <div className="lx-tracking-status-box rechazada">
                  <XCircle size={18} className="flex-shrink-0" />
                  <span>Solicitud rechazada</span>
                </div>
              ) : (
                <div className="lx-horizontal-stepper">
                  {ETAPAS_RASTREO.map((etapaNombre, idx) => {
                    const completada = idx < indiceEtapaRastreo || indiceEtapaRastreo === 4;
                    const actual = idx === indiceEtapaRastreo && indiceEtapaRastreo < 4;
                    return (
                      <div
                        key={etapaNombre}
                        className={`lx-h-step ${
                          completada ? 'completada' : actual ? 'actual' : 'pendiente'
                        }`}
                      >
                        <div className="lx-h-step-track">
                          <div className="lx-h-step-node">
                            {completada ? <CheckCircle2 size={14} /> : idx + 1}
                          </div>
                          {idx < ETAPAS_RASTREO.length - 1 && <div className="lx-h-step-line" />}
                        </div>
                        <div className="lx-h-step-label">{etapaNombre}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
