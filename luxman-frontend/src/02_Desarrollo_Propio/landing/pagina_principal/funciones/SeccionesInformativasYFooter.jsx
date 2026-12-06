// Secciones informativas (Quiénes Somos, Especialización Sectorial) y cierre (Ubicación y Footer).
import { ChevronRight, Mail, MapPin, Phone } from 'lucide-react';
import {
  DATOS_CONTACTO,
  URL_MAPA,
  EQUIPOS_PRINCIPALES,
  SECTORES_INDUSTRIALES,
} from '../parametros/parametrosCatalogoYSectores';

export function SeccionesInformativas({
  desplazarASeccion,
  iniciarCotizacionConContexto,
  indiceSectorActivo,
  setIndiceSectorActivo,
  sectorActualObj,
}) {
  return (
    <>
      <section id="quienes-somos" className="lx-band-gray lx-about-industrial">
        <div className="container">
          <div className="lx-about-grid">
            <div className="lx-about-col-left">
              <h2 className="lx-title-dark">¿Quiénes somos?</h2>
              <p className="lx-body-dark mb-0">
                Somos un fabricante especializado en el diseño y manufactura de equipos de proceso
                en acero inoxidable grado sanitario e industrial (AISI 304 y 316L). Desarrollamos
                soluciones a la medida para los sectores agroalimentario, farmacéutico, cosmético y
                químico, cumpliendo con los estándares de soldadura, acabado y resistencia que exige
                cada planta productiva.
              </p>

              <div className="lx-about-location-card">
                <span className="lx-about-location-icon" aria-hidden="true">
                  <MapPin size={18} strokeWidth={2} />
                </span>
                <div className="lx-about-location-body">
                  <strong className="lx-about-location-title">
                    Planta y Taller — Valle de México
                  </strong>
                  <span className="lx-about-location-address">{DATOS_CONTACTO.ubicacion}</span>
                  <a
                    href="#ubicacion"
                    onClick={(e) => {
                      e.preventDefault();
                      desplazarASeccion('ubicacion');
                    }}
                    className="lx-about-map-link"
                  >
                    Ver ubicación en el mapa ↓
                  </a>
                </div>
              </div>
            </div>

            <div className="lx-about-divider" aria-hidden="true" />

            <div className="lx-about-col-right">
              <h2 className="lx-title-dark lx-fabricamos-heading">Fabricamos</h2>
              <div className="list-group list-group-flush lx-equipment-list">
                {EQUIPOS_PRINCIPALES.map((item) => (
                  <div key={item.numero} className="list-group-item lx-equipment-row">
                    <span className="lx-equipment-num">{item.numero}</span>
                    <div className="lx-equipment-info">
                      <h3 className="lx-equipment-name">{item.nombre}</h3>
                      <p className="lx-equipment-desc mb-0">{item.detalle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => iniciarCotizacionConContexto({ equipo: item.equipo_chatbot })}
                      className="lx-equipment-link"
                    >
                      Cotizar este equipo →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="sectores" className="lx-band-white">
        <div className="container">
          <h2 className="lx-title-dark mb-4">Especialización Sectorial</h2>

          <div className="row g-4 align-items-stretch">
            <div className="col-lg-4">
              <div className="lx-sector-list" role="tablist" aria-label="Sectores atendidos">
                {SECTORES_INDUSTRIALES.map((item, idx) => {
                  const activo = idx === indiceSectorActivo;
                  return (
                    <button
                      key={item.numero}
                      type="button"
                      role="tab"
                      aria-selected={activo}
                      onClick={() => setIndiceSectorActivo(idx)}
                      className={`lx-sector-item ${activo ? 'activo' : ''}`}
                    >
                      <span className="lx-sector-item-num">{item.numero}</span>
                      <span className="lx-sector-item-name">{item.sector}</span>
                      <ChevronRight size={16} className="lx-sector-item-chevron" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="col-lg-8">
              <div className="lx-sector-sheet h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="lx-sector-sheet-header">
                    <h3 className="lx-sector-sheet-title mb-0">{sectorActualObj.sector}</h3>
                    <span className="lx-sector-alloy">{sectorActualObj.aleacion}</span>
                  </div>

                  <div className="lx-sector-meta-block">
                    <div className="lx-meta-heading">Norma y acabado sanitario aplicable</div>
                    <p className="lx-meta-text mb-0">{sectorActualObj.norma_acabado}</p>
                  </div>

                  <div className="lx-sector-meta-block border-bottom-0 pb-0">
                    <div className="lx-meta-heading">Equipos típicos fabricados</div>
                    <ul className="lx-sector-equip-ul mb-0">
                      {sectorActualObj.equipos_tipicos.map((eq, idx) => (
                        <li key={idx}>{eq}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lx-sector-sheet-footer">
                  <button
                    type="button"
                    onClick={() => iniciarCotizacionConContexto({ sector: sectorActualObj.sector })}
                    className="lx-link-action-navy"
                  >
                    Solicitar cotización para este sector →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function UbicacionYFooter({ desplazarASeccion }) {
  return (
    <>
      <section id="ubicacion" className="lx-band-gray">
        <div className="container">
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-5 d-flex flex-column justify-content-center">
              <h2 className="lx-title-dark mb-4">Ubicación y Contacto</h2>

              <div className="lx-contact-table">
                <div className="lx-contact-row">
                  <MapPin size={18} className="lx-contact-ico" />
                  <div>
                    <div className="lx-contact-label">Planta Industrial</div>
                    <div className="lx-contact-value">{DATOS_CONTACTO.ubicacion}</div>
                  </div>
                </div>

                <div className="lx-contact-row">
                  <Phone size={18} className="lx-contact-ico" />
                  <div>
                    <div className="lx-contact-label">Teléfono</div>
                    <a href="tel:+5215530279919" className="lx-contact-anchor">
                      {DATOS_CONTACTO.telefono}
                    </a>
                  </div>
                </div>

                <div className="lx-contact-row border-bottom-0">
                  <Mail size={18} className="lx-contact-ico" />
                  <div>
                    <div className="lx-contact-label">Correo electrónico</div>
                    <a
                      href={`mailto:${DATOS_CONTACTO.correo}`}
                      className="lx-contact-anchor text-break"
                    >
                      {DATOS_CONTACTO.correo}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="lx-map-frame">
                <iframe
                  title="Ubicación Equipos Inoxidables Luxman"
                  src={URL_MAPA}
                  className="lx-map-embed"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="lx-footer-navy">
        <div className="container lx-footer-inner">
          <div className="lx-footer-brand">
            <strong>EQUIPOS INOXIDABLES LUXMAN</strong>
            <span>Ecatepec, Estado de México · {DATOS_CONTACTO.correo}</span>
          </div>

          <div className="lx-footer-nav">
            <button
              type="button"
              onClick={() => desplazarASeccion('galeria-equipos')}
              className="lx-footer-btn"
            >
              Equipos
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('quienes-somos')}
              className="lx-footer-btn"
            >
              Quiénes Somos
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('sectores')}
              className="lx-footer-btn"
            >
              Sectores
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('cotizar')}
              className="lx-footer-btn"
            >
              Cotizar
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('rastreo')}
              className="lx-footer-btn"
            >
              Rastrear Pedido
            </button>
            <button
              type="button"
              onClick={() => desplazarASeccion('ubicacion')}
              className="lx-footer-btn"
            >
              Ubicación
            </button>
          </div>

          <div className="lx-footer-copy">
            © 2026 Equipos Inoxidables Luxman. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </>
  );
}
