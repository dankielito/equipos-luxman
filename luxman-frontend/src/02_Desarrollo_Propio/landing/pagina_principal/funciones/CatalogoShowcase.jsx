// Vitrina Multi-Tarjeta del Catálogo de Equipos Fabricados y visor Lightbox ampliado.
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

export function ModalLightboxCatalogo({
  indiceLightbox,
  setIndiceLightbox,
  imagenesCategoria,
  categoriaActiva,
  irLightboxAnterior,
  irLightboxSiguiente,
  iniciarCotizacionConContexto,
}) {
  if (indiceLightbox === null || !imagenesCategoria[indiceLightbox]) return null;

  return (
    <div
      className="lx-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Vista ampliada de ${categoriaActiva.titulo}`}
      onClick={() => setIndiceLightbox(null)}
    >
      <div className="lx-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => setIndiceLightbox(null)}
          className="lx-lightbox-close"
          aria-label="Cerrar vista ampliada"
        >
          ✕
        </button>

        <div className="lx-lightbox-stage">
          {imagenesCategoria.length > 1 && (
            <button
              type="button"
              onClick={irLightboxAnterior}
              className="lx-lightbox-arrow lx-lb-prev"
              aria-label="Imagen anterior"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          <img
            src={imagenesCategoria[indiceLightbox]}
            alt={`${categoriaActiva.titulo} — Vista ampliada ${indiceLightbox + 1}`}
            className="lx-lightbox-img"
          />

          {imagenesCategoria.length > 1 && (
            <button
              type="button"
              onClick={irLightboxSiguiente}
              className="lx-lightbox-arrow lx-lb-next"
              aria-label="Imagen siguiente"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>

        <div className="lx-lightbox-bar">
          <div>
            <span className="lx-lightbox-alloy">{categoriaActiva.aleacion}</span>
            <h4 className="lx-lightbox-title mb-0">
              {categoriaActiva.titulo}
              {imagenesCategoria.length > 1 && (
                <span className="lx-lightbox-count">
                  ({indiceLightbox + 1} / {imagenesCategoria.length})
                </span>
              )}
            </h4>
          </div>

          <button
            type="button"
            onClick={() =>
              iniciarCotizacionConContexto({
                equipo: categoriaActiva.equipo_chatbot,
              })
            }
            className="lx-lightbox-cta"
          >
            Cotizar este equipo →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CatalogoShowcase({
  categoriasCatalogo,
  indiceCategoriaSegura,
  categoriaActiva,
  imagenesCategoria,
  claseCantidadShowcase,
  pistaShowcaseRef,
  seleccionarCategoriaCatalogo,
  deslizarShowcaseHorizontal,
  setIndiceLightbox,
  iniciarCotizacionConContexto,
}) {
  return (
    <section id="galeria-equipos" className="lx-band-white">
      <div className="container">
        <div className="lx-showcase-header text-center">
          <h2 className="lx-title-dark mb-3">Catálogo de Equipos Fabricados</h2>

          <div className="lx-showcase-nav-wrap">
            <nav
              className="nav nav-underline lx-showcase-nav"
              role="tablist"
              aria-label="Categorías de equipos fabricados"
            >
              {categoriasCatalogo.map((cat, idx) => {
                const activa = idx === indiceCategoriaSegura;
                return (
                  <button
                    key={cat.titulo}
                    type="button"
                    role="tab"
                    aria-selected={activa}
                    onClick={() => seleccionarCategoriaCatalogo(idx)}
                    className={`nav-link lx-showcase-tab ${activa ? 'active' : ''}`}
                  >
                    {cat.titulo}
                  </button>
                );
              })}
            </nav>
          </div>

          <p className="lx-showcase-lead mx-auto mb-0">{categoriaActiva.descripcion}</p>
        </div>

        <div className="lx-showcase-outer">
          {imagenesCategoria.length > 3 && (
            <button
              type="button"
              onClick={() => deslizarShowcaseHorizontal(-1)}
              className="lx-showcase-float-btn lx-float-left"
              aria-label="Deslizar equipos hacia la izquierda"
            >
              <ChevronLeft size={20} strokeWidth={2.2} />
            </button>
          )}

          <div
            ref={pistaShowcaseRef}
            key={categoriaActiva.titulo}
            className={`lx-showcase-track ${claseCantidadShowcase}`}
          >
            {imagenesCategoria.map((rutaImg, idx) => (
              <article
                key={rutaImg}
                className="lx-showcase-card"
                onClick={() => setIndiceLightbox(idx)}
              >
                <img
                  src={rutaImg}
                  alt={`${categoriaActiva.titulo} ${idx + 1}`}
                  className="lx-showcase-img"
                  loading="lazy"
                />

                <span className="lx-showcase-zoom" aria-hidden="true">
                  <ZoomIn size={16} />
                </span>

                <div className="lx-showcase-gradient">
                  <span className="lx-showcase-alloy">{categoriaActiva.aleacion}</span>
                  <h3 className="lx-showcase-card-title">{categoriaActiva.titulo}</h3>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      iniciarCotizacionConContexto({
                        equipo: categoriaActiva.equipo_chatbot,
                      });
                    }}
                    className="lx-showcase-cta"
                  >
                    Cotizar este equipo →
                  </button>
                </div>
              </article>
            ))}
          </div>

          {imagenesCategoria.length > 3 && (
            <button
              type="button"
              onClick={() => deslizarShowcaseHorizontal(1)}
              className="lx-showcase-float-btn lx-float-right"
              aria-label="Deslizar equipos hacia la derecha"
            >
              <ChevronRight size={20} strokeWidth={2.2} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
