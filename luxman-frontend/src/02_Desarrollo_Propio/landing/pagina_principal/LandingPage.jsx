/**
 * Orquestador principal de la Landing Page pública de Equipos Inoxidables Luxman.
 * Integra la barra de navegación, Hero editorial, Catálogo Showcase dinámico + Lightbox,
 * secciones informativas/sectoriales, Asistente de Ingeniería de 4 pasos y Rastreo de Pedido.
 */
import './css/LandingPage.css';
import { useEstadoLandingPage } from './funciones/useEstadoLandingPage';
import NavbarYHeroLanding from './funciones/NavbarYHeroLanding';
import CatalogoShowcase, { ModalLightboxCatalogo } from './funciones/CatalogoShowcase';
import {
  SeccionesInformativas,
  UbicacionYFooter,
} from './funciones/SeccionesInformativasYFooter';
import VentanaAsistenteBlanca from './funciones/VentanaAsistenteBlanca';
import RastreoPedido from './funciones/RastreoPedido';

function LandingPage() {
  const {
    seccionCotizarRef,
    pistaShowcaseRef,
    inputFolioRef,
    ...vm
  } = useEstadoLandingPage();

  const propsAsistente = {
    paso: vm.pasoChat,
    setPaso: vm.setPasoChat,
    datosChat: vm.datosChat,
    setDatosChat: vm.setDatosChat,
    estadoEnvio: vm.estadoEnvioChat,
    errorEnvio: vm.errorEnvioChat,
    idSolicitudCreada: vm.idSolicitudCreada,
    folioCreado: vm.folioCreado,
    alEnviarSolicitud: vm.enviarSolicitudChatbot,
    alReiniciar: vm.reiniciarChatbot,
  };

  return (
    <div className="lx-landing">
      <NavbarYHeroLanding
        menuMovilAbierto={vm.menuMovilAbierto}
        setMenuMovilAbierto={vm.setMenuMovilAbierto}
        desplazarASeccion={vm.desplazarASeccion}
        irARastreoYEnfocar={vm.irARastreoYEnfocar}
        iniciarCotizacionConContexto={vm.iniciarCotizacionConContexto}
      />

      <CatalogoShowcase
        categoriasCatalogo={vm.categoriasCatalogo}
        indiceCategoriaSegura={vm.indiceCategoriaSegura}
        categoriaActiva={vm.categoriaActiva}
        imagenesCategoria={vm.imagenesCategoria}
        claseCantidadShowcase={vm.claseCantidadShowcase}
        pistaShowcaseRef={pistaShowcaseRef}
        seleccionarCategoriaCatalogo={vm.seleccionarCategoriaCatalogo}
        deslizarShowcaseHorizontal={vm.deslizarShowcaseHorizontal}
        setIndiceLightbox={vm.setIndiceLightbox}
        iniciarCotizacionConContexto={vm.iniciarCotizacionConContexto}
      />

      <SeccionesInformativas
        desplazarASeccion={vm.desplazarASeccion}
        iniciarCotizacionConContexto={vm.iniciarCotizacionConContexto}
        indiceSectorActivo={vm.indiceSectorActivo}
        setIndiceSectorActivo={vm.setIndiceSectorActivo}
        sectorActualObj={vm.sectorActualObj}
      />

      <section id="cotizar" ref={seccionCotizarRef} className="lx-band-navy">
        <div className="container">
          <div className="lx-chatbot-layout">
            <h2 className="lx-title-white mb-4">Cotiza tu equipo</h2>
            <VentanaAsistenteBlanca {...propsAsistente} />
          </div>
        </div>
      </section>

      <RastreoPedido
        inputFolioRef={inputFolioRef}
        folioBusqueda={vm.folioBusqueda}
        setFolioBusqueda={vm.setFolioBusqueda}
        buscandoFolio={vm.buscandoFolio}
        resultadoRastreo={vm.resultadoRastreo}
        errorRastreo={vm.errorRastreo}
        esRastreoPendiente={vm.esRastreoPendiente}
        esRastreoRechazado={vm.esRastreoRechazado}
        indiceEtapaRastreo={vm.indiceEtapaRastreo}
        consultarFolioRastreo={vm.consultarFolioRastreo}
      />

      <UbicacionYFooter desplazarASeccion={vm.desplazarASeccion} />

      <ModalLightboxCatalogo
        indiceLightbox={vm.indiceLightbox}
        setIndiceLightbox={vm.setIndiceLightbox}
        imagenesCategoria={vm.imagenesCategoria}
        categoriaActiva={vm.categoriaActiva}
        irLightboxAnterior={vm.irLightboxAnterior}
        irLightboxSiguiente={vm.irLightboxSiguiente}
        iniciarCotizacionConContexto={vm.iniciarCotizacionConContexto}
      />

      <div className="lx-fab-container">
        {vm.widgetFlotanteAbierto && (
          <div className="lx-fab-panel">
            <div className="d-flex justify-content-end mb-1">
              <button
                type="button"
                onClick={() => vm.setWidgetFlotanteAbierto(false)}
                className="lx-fab-close"
              >
                ✕ Cerrar
              </button>
            </div>
            <VentanaAsistenteBlanca {...propsAsistente} compacto />
          </div>
        )}

        <button
          type="button"
          onClick={() => vm.setWidgetFlotanteAbierto((v) => !v)}
          className="lx-fab-trigger"
        >
          <span>{vm.widgetFlotanteAbierto ? 'Cerrar asistente' : 'Cotizar equipo'}</span>
        </button>
      </div>
    </div>
  );
}

export default LandingPage;
