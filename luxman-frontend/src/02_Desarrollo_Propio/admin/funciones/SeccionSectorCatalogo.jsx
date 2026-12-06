// Tarjetas de fotografías por sector y modales de confirmación/vista previa del catálogo TI.
import { Upload, RefreshCw, Trash2 } from 'lucide-react';
import { URL_BASE } from '../../../01_Infraestructura_Integrada/api/api';
import {
  CATEGORIAS_SHOWCASE,
  CATEGORIA_DEFECTO_POR_SECTOR,
} from '../parametros/parametrosAdmin';

export function ListaSectoresCatalogo({
  sectoresMostrados,
  imagenes,
  subiendoSector,
  procesandoId,
  categoriaPorSector,
  setCategoriaPorSector,
  iniciarSubidaSector,
  iniciarReemplazo,
  setImagenAEliminar,
  setImagenAmpliada,
}) {
  return (
    <div className="d-flex flex-column gap-4">
      {sectoresMostrados.map((sector) => {
        const listaSector = imagenes.filter((img) => img.sector === sector);
        const subiendoAqui = subiendoSector === sector;

        return (
          <section key={sector} className="lx-admin-sector-card shadow-sm">
            <div className="lx-admin-sector-header d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div className="d-flex align-items-center gap-2">
                <h5 className="fw-bold mb-0 text-dark">{sector}</h5>
                <span className="badge rounded-pill text-bg-secondary">
                  {listaSector.length}{' '}
                  {listaSector.length === 1 ? 'fotografía' : 'fotografías'}
                </span>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <select
                  aria-label={`Línea de equipo para nuevas fotos en ${sector}`}
                  value={categoriaPorSector[sector] || CATEGORIA_DEFECTO_POR_SECTOR[sector]}
                  onChange={(e) =>
                    setCategoriaPorSector((prev) => ({
                      ...prev,
                      [sector]: e.target.value,
                    }))
                  }
                  className="form-select form-select-sm"
                  style={{ width: 'auto', minWidth: '210px' }}
                >
                  {CATEGORIAS_SHOWCASE.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={subiendoAqui}
                  onClick={() => iniciarSubidaSector(sector)}
                  className="btn btn-primary btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                >
                  <Upload size={15} />
                  <span>{subiendoAqui ? 'Subiendo...' : 'Subir nueva imagen'}</span>
                </button>
              </div>
            </div>

            <div className="p-3 p-md-4">
              {listaSector.length === 0 ? (
                <div className="text-center text-secondary py-4 small">
                  No hay fotografías registradas actualmente en este sector. Usa el botón{' '}
                  <strong>Subir nueva imagen</strong> para agregar una.
                </div>
              ) : (
                <div className="lx-admin-photo-grid">
                  {listaSector.map((item, idx) => {
                    const urlCompleta = `${URL_BASE}${item.url_imagen}`;
                    const enProceso = procesandoId === item.id_imagen;

                    return (
                      <div key={item.id_imagen} className="lx-admin-photo-card">
                        <div
                          className="lx-admin-photo-frame"
                          onClick={() => setImagenAmpliada(urlCompleta)}
                          role="button"
                          tabIndex={0}
                          aria-label={`Ampliar vista previa ${idx + 1} de ${sector}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setImagenAmpliada(urlCompleta);
                            }
                          }}
                        >
                          <img
                            src={urlCompleta}
                            alt={`Equipo inoxidable — ${sector}`}
                            className="lx-admin-photo-img"
                            loading="lazy"
                          />
                        </div>

                        <div className="lx-admin-photo-actions">
                          <button
                            type="button"
                            disabled={enProceso}
                            onClick={() => iniciarReemplazo(item.id_imagen)}
                            className="btn btn-outline-primary btn-sm fw-semibold d-inline-flex align-items-center justify-content-center gap-1"
                          >
                            <RefreshCw size={14} />
                            <span>{enProceso ? 'Guardando...' : 'Reemplazar'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={enProceso}
                            onClick={() => setImagenAEliminar(item)}
                            className="btn btn-outline-danger btn-sm fw-semibold d-inline-flex align-items-center justify-content-center gap-1"
                          >
                            <Trash2 size={14} />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function ModalesCatalogoSectores({
  imagenAEliminar,
  setImagenAEliminar,
  eliminando,
  confirmarEliminacion,
  imagenAmpliada,
  setImagenAmpliada,
}) {
  return (
    <>
      {imagenAEliminar && (
        <div
          className="lx-admin-modal-backdrop"
          onClick={() => !eliminando && setImagenAEliminar(null)}
        >
          <div
            className="card shadow-lg border-0 w-100"
            style={{ maxWidth: '420px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">Confirmar eliminación</span>
              <button
                type="button"
                className="btn-close btn-close-white"
                disabled={eliminando}
                onClick={() => setImagenAEliminar(null)}
              />
            </div>
            <div className="card-body p-4 text-center">
              <img
                src={`${URL_BASE}${imagenAEliminar.url_imagen}`}
                alt={`Vista previa — ${imagenAEliminar.sector}`}
                className="lx-admin-modal-preview mb-3"
              />
              <p className="mb-1 text-dark fw-semibold">
                ¿Deseas eliminar esta fotografía del sector {imagenAEliminar.sector}?
              </p>
              <p className="text-secondary small mb-0">
                El cambio se reflejará de inmediato en el Catálogo de Equipos Fabricados de la
                Landing Page.
              </p>
            </div>
            <div className="card-footer bg-light d-flex justify-content-end gap-2">
              <button
                type="button"
                disabled={eliminando}
                onClick={() => setImagenAEliminar(null)}
                className="btn btn-outline-secondary btn-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminando}
                onClick={confirmarEliminacion}
                className="btn btn-danger btn-sm fw-semibold"
              >
                {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {imagenAmpliada && (
        <div className="lx-admin-modal-backdrop" onClick={() => setImagenAmpliada(null)}>
          <div className="position-relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setImagenAmpliada(null)}
              className="btn btn-dark btn-sm position-absolute top-0 end-0 m-2 rounded-circle"
              style={{ width: '34px', height: '34px' }}
              aria-label="Cerrar vista previa"
            >
              ✕
            </button>
            <img
              src={imagenAmpliada}
              alt="Vista previa ampliada"
              className="lx-admin-lightbox-img"
            />
          </div>
        </div>
      )}
    </>
  );
}
