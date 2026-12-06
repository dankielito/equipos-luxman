// Barra de navegación superior responsiva y Hero editorial azul marino de la Landing Page.

export default function NavbarYHeroLanding({
  menuMovilAbierto,
  setMenuMovilAbierto,
  desplazarASeccion,
  irARastreoYEnfocar,
  iniciarCotizacionConContexto,
}) {
  return (
    <>
      <header className="lx-navbar">
        <div className="container lx-navbar-inner">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="lx-brand"
          >
            LUXMAN
          </a>

          <nav className="lx-nav-links d-none d-lg-flex">
            <button
              type="button"
              onClick={() => desplazarASeccion('galeria-equipos')}
              className="lx-nav-link"
            >
              Equipos
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('quienes-somos')}
              className="lx-nav-link"
            >
              Quiénes Somos
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('sectores')}
              className="lx-nav-link"
            >
              Sectores
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('cotizar')}
              className="lx-nav-link"
            >
              Cotizar
            </button>
            <button
              type="button"
              onClick={irARastreoYEnfocar}
              className="lx-nav-link"
            >
              Rastrear Pedido
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('ubicacion')}
              className="lx-nav-link"
            >
              Ubicación
            </button>
          </nav>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => iniciarCotizacionConContexto()}
              className="lx-btn-cta-header d-none d-sm-inline-flex"
            >
              Cotizar equipo
            </button>

            <button
              type="button"
              className="lx-mobile-toggle d-lg-none"
              onClick={() => setMenuMovilAbierto((v) => !v)}
              aria-label="Menú de navegación"
              aria-expanded={menuMovilAbierto}
            >
              {menuMovilAbierto ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {menuMovilAbierto && (
          <div className="lx-mobile-drawer d-lg-none">
            <div className="container py-3 d-flex flex-column gap-1">
              <button
                type="button"
                onClick={() => desplazarASeccion('galeria-equipos')}
                className="lx-mobile-link"
              >
                Equipos
              </button>
              <button
                type="button"
                onClick={() => desplazarASeccion('quienes-somos')}
                className="lx-mobile-link"
              >
                Quiénes Somos
              </button>
              <button
                type="button"
                onClick={() => desplazarASeccion('sectores')}
                className="lx-mobile-link"
              >
                Sectores
              </button>
              <button
                type="button"
                onClick={() => desplazarASeccion('cotizar')}
                className="lx-mobile-link"
              >
                Cotizar
              </button>
              <button
                type="button"
                onClick={() => desplazarASeccion('rastreo')}
                className="lx-mobile-link"
              >
                Rastrear Pedido
              </button>
              <button
                type="button"
                onClick={() => desplazarASeccion('ubicacion')}
                className="lx-mobile-link"
              >
                Ubicación
              </button>
              <button
                type="button"
                onClick={() => iniciarCotizacionConContexto()}
                className="lx-btn-cta-header w-100 justify-content-center mt-2"
              >
                Cotizar equipo
              </button>
            </div>
          </div>
        )}
      </header>

      <section id="inicio" className="lx-hero-navy">
        <div className="container">
          <div className="lx-hero-editorial">
            <h1 className="lx-hero-heading">
              Diseño y Fabricación de Equipos de Proceso en Acero Inoxidable
            </h1>
            <p className="lx-hero-copy">
              Manufactura industrial especializada de tanques, reactores, marmitas y sistemas de
              mezclado para plantas productivas en México.
            </p>
            <div className="lx-hero-actions">
              <button
                type="button"
                onClick={() => iniciarCotizacionConContexto()}
                className="lx-btn-hero-primary"
              >
                Cotizar equipo
              </button>
              <button
                type="button"
                onClick={irARastreoYEnfocar}
                className="lx-btn-hero-secondary"
              >
                Rastrear pedido
              </button>
            </div>
          </div>

          <div className="lx-hero-specs-strip">
            <div className="lx-hero-spec-item">
              <span className="lx-hero-spec-title">AISI 304 / 316L</span>
              <span className="lx-hero-spec-sub">Acero inoxidable grado sanitario y químico</span>
            </div>
            <div className="lx-hero-spec-item">
              <span className="lx-hero-spec-title">Acabado Sanitario</span>
              <span className="lx-hero-spec-sub">Soldadura TIG pasivada y pulido interior</span>
            </div>
            <div className="lx-hero-spec-item">
              <span className="lx-hero-spec-title">Fabricación a la Medida</span>
              <span className="lx-hero-spec-sub">Dimensionamiento según plano y proceso</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
