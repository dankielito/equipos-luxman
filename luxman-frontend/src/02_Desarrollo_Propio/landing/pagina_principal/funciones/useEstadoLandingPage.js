// Hook de estado, sincronización de catálogo dinámico, asistente de cotización y rastreo de folio.
import { useState, useRef, useEffect } from 'react';
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';
import {
  URL_SOLICITUDES,
  URL_SEGUIMIENTO,
  URL_CATALOGO_PUBLICO,
  CATEGORIAS_CARRUSEL,
  SECTORES_INDUSTRIALES,
  ETAPAS_RASTREO,
} from '../parametros/parametrosCatalogoYSectores';
import { DATOS_CHAT_INICIALES } from '../parametros/parametrosAsistenteCotizacion';
import {
  construirResumenGuiadoPaso3,
  construirDetalleEspecificaciones,
} from './helpersLanding';

export function useEstadoLandingPage() {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const [categoriasCatalogo, setCategoriasCatalogo] = useState(CATEGORIAS_CARRUSEL);
  const [indiceCategoriaActiva, setIndiceCategoriaActiva] = useState(0);
  const [indiceLightbox, setIndiceLightbox] = useState(null);

  useEffect(() => {
    let cancelado = false;
    const cargarCatalogoDinamico = async () => {
      try {
        const respuesta = await fetch(URL_CATALOGO_PUBLICO, { cache: 'no-store' });
        if (!respuesta.ok) return;
        const datos = await respuesta.json();
        if (cancelado || !Array.isArray(datos)) return;

        const actualizadas = CATEGORIAS_CARRUSEL.map((catBase) => {
          const rutasDinamicas = datos
            .filter((item) => item.categoria_equipo === catBase.titulo && item.url_imagen)
            .map((item) => `${URL_BASE}${item.url_imagen}`);
          return {
            ...catBase,
            imagenes: rutasDinamicas,
          };
        }).filter((cat) => cat.imagenes.length > 0);

        if (actualizadas.length > 0) {
          setCategoriasCatalogo(actualizadas);
        }
      } catch {
        // Conserva el catálogo base local si el servidor aún no está disponible
      }
    };

    cargarCatalogoDinamico();
    return () => {
      cancelado = true;
    };
  }, []);

  const [indiceSectorActivo, setIndiceSectorActivo] = useState(0);

  const [widgetFlotanteAbierto, setWidgetFlotanteAbierto] = useState(false);
  const [pasoChat, setPasoChat] = useState(1);
  const [datosChat, setDatosChat] = useState(DATOS_CHAT_INICIALES);
  const [estadoEnvioChat, setEstadoEnvioChat] = useState('inicial');
  const [errorEnvioChat, setErrorEnvioChat] = useState('');
  const [idSolicitudCreada, setIdSolicitudCreada] = useState(null);
  const [folioCreado, setFolioCreado] = useState('');

  const [folioBusqueda, setFolioBusqueda] = useState('');
  const [buscandoFolio, setBuscandoFolio] = useState(false);
  const [resultadoRastreo, setResultadoRastreo] = useState(null);
  const [errorRastreo, setErrorRastreo] = useState('');

  const pistaShowcaseRef = useRef(null);
  const seccionCotizarRef = useRef(null);
  const inputFolioRef = useRef(null);

  const indiceCategoriaSegura =
    indiceCategoriaActiva < categoriasCatalogo.length ? indiceCategoriaActiva : 0;
  const categoriaActiva =
    categoriasCatalogo[indiceCategoriaSegura] || categoriasCatalogo[0];
  const imagenesCategoria = categoriaActiva.imagenes;

  const sectorActualObj = SECTORES_INDUSTRIALES[indiceSectorActivo] || SECTORES_INDUSTRIALES[0];

  const seleccionarCategoriaCatalogo = (nuevoIndice) => {
    setIndiceCategoriaActiva(nuevoIndice);
    setIndiceLightbox(null);
    if (pistaShowcaseRef.current) {
      pistaShowcaseRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const deslizarShowcaseHorizontal = (direccion) => {
    if (!pistaShowcaseRef.current) return;
    const desplazamiento = Math.max(300, Math.round(pistaShowcaseRef.current.clientWidth * 0.72));
    pistaShowcaseRef.current.scrollBy({
      left: direccion * desplazamiento,
      behavior: 'smooth',
    });
  };

  const irLightboxAnterior = () => {
    setIndiceLightbox((prev) =>
      prev === null ? null : prev <= 0 ? imagenesCategoria.length - 1 : prev - 1
    );
  };

  const irLightboxSiguiente = () => {
    setIndiceLightbox((prev) =>
      prev === null ? null : prev >= imagenesCategoria.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(() => {
    if (indiceLightbox === null) return undefined;
    const manejarTeclado = (e) => {
      if (e.key === 'Escape') setIndiceLightbox(null);
      if (e.key === 'ArrowLeft' && imagenesCategoria.length > 1) {
        setIndiceLightbox((prev) => (prev <= 0 ? imagenesCategoria.length - 1 : prev - 1));
      }
      if (e.key === 'ArrowRight' && imagenesCategoria.length > 1) {
        setIndiceLightbox((prev) => (prev >= imagenesCategoria.length - 1 ? 0 : prev + 1));
      }
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [indiceLightbox, imagenesCategoria.length]);

  const desplazarASeccion = (idElemento) => {
    setMenuMovilAbierto(false);
    const nodo = document.getElementById(idElemento);
    if (nodo) {
      nodo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const irARastreoYEnfocar = () => {
    desplazarASeccion('rastreo');
    setTimeout(() => inputFolioRef.current?.focus(), 400);
  };

  const iniciarCotizacionConContexto = ({ sector, equipo } = {}) => {
    setMenuMovilAbierto(false);
    setWidgetFlotanteAbierto(false);
    setIndiceLightbox(null);

    if (estadoEnvioChat === 'exito') {
      setEstadoEnvioChat('inicial');
      setIdSolicitudCreada(null);
      setFolioCreado('');
    }

    setDatosChat((prev) => ({
      ...prev,
      sector: sector || prev.sector,
      tipo_equipo: equipo || prev.tipo_equipo,
    }));

    if (sector && equipo) {
      setPasoChat(3);
    } else if (sector) {
      setPasoChat(2);
    } else if (equipo && datosChat.sector) {
      setPasoChat(3);
    } else if (!datosChat.sector) {
      setPasoChat(1);
    }

    if (seccionCotizarRef.current) {
      seccionCotizarRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const reiniciarChatbot = () => {
    setPasoChat(1);
    setEstadoEnvioChat('inicial');
    setErrorEnvioChat('');
    setIdSolicitudCreada(null);
    setFolioCreado('');
    setDatosChat(DATOS_CHAT_INICIALES);
  };

  const enviarSolicitudChatbot = async (evento) => {
    evento.preventDefault();
    const digitosTelefono = datosChat.telefono.replace(/\D/g, '');
    if (digitosTelefono.length !== 10) {
      setErrorEnvioChat('Ingresa los 10 dígitos de tu número telefónico.');
      return;
    }

    setEstadoEnvioChat('enviando');
    setErrorEnvioChat('');

    const resumenEquipo = `${datosChat.tipo_equipo || 'Equipo inoxidable'}${
      datosChat.capacidad_litros ? ` (${datosChat.capacidad_litros.trim()})` : ''
    }`.slice(0, 100);

    const detallesConcatenados = construirResumenGuiadoPaso3(datosChat);

    const lineasMensaje = [
      `Sector: ${datosChat.sector || 'Otro'}`,
      `Capacidad aprox.: ${datosChat.capacidad_litros || 'Por definir'}`,
      `Tipo de fondo: ${datosChat.tipo_fondo || 'Por definir'}`,
    ];
    if (datosChat.producto_procesar.trim()) {
      lineasMensaje.push(`Producto a procesar: ${datosChat.producto_procesar.trim()}`);
    }
    if (datosChat.condiciones_termicas.trim()) {
      lineasMensaje.push(`Condiciones térmicas: ${datosChat.condiciones_termicas.trim()}`);
    }

    const payload = {
      nombre: datosChat.nombre.trim(),
      empresa: datosChat.empresa.trim() || null,
      correo: datosChat.correo.trim(),
      telefono: `+52 ${digitosTelefono}`,
      sector: datosChat.sector || 'Otro',
      tipo_equipo: resumenEquipo,
      capacidad_litros: datosChat.capacidad_litros.trim(),
      especificaciones: construirDetalleEspecificaciones(
        datosChat.tipo_fondo,
        detallesConcatenados
      ),
      mensaje: lineasMensaje.join('\n').slice(0, 1950),
    };

    try {
      const respuesta = await fetch(URL_SOLICITUDES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!respuesta.ok) {
        const msg = await respuesta.text();
        throw new Error(msg || 'No se pudo registrar la solicitud.');
      }

      const data = await respuesta.json();
      setIdSolicitudCreada(data.id_solicitud);
      setFolioCreado(data.folio || '');
      setEstadoEnvioChat('exito');
    } catch (err) {
      setErrorEnvioChat(
        err instanceof TypeError
          ? 'Error de conexión con el servidor. Intenta nuevamente o contáctanos por teléfono.'
          : err.message
      );
      setEstadoEnvioChat('error');
    }
  };

  const consultarFolioRastreo = async (evento) => {
    evento.preventDefault();
    const limpio = folioBusqueda.trim();
    if (!limpio) {
      setErrorRastreo('Ingresa el código de folio asignado a tu pedido.');
      setResultadoRastreo(null);
      return;
    }

    setBuscandoFolio(true);
    setErrorRastreo('');
    try {
      const respuesta = await fetch(`${URL_SEGUIMIENTO}/${encodeURIComponent(limpio)}`);
      if (respuesta.status === 404) {
        setResultadoRastreo(null);
        setErrorRastreo('No se encontró ninguna solicitud ni pedido registrado con ese folio.');
        return;
      }
      if (!respuesta.ok) {
        throw new Error('No se pudo consultar el seguimiento del pedido.');
      }

      const datos = await respuesta.json();
      setResultadoRastreo(datos);
    } catch (err) {
      setResultadoRastreo(null);
      setErrorRastreo(err.message || 'Error al consultar el folio.');
    } finally {
      setBuscandoFolio(false);
    }
  };

  const estadoRastreo = resultadoRastreo
    ? (resultadoRastreo.estado_seguimiento || resultadoRastreo.etapa_fabricacion || '')
        .trim()
        .toUpperCase()
    : '';
  const esRastreoPendiente = estadoRastreo === 'PENDIENTE';
  const esRastreoRechazado = estadoRastreo === 'RECHAZADA' || estadoRastreo === 'RECHAZADO';
  const indiceEtapaRastreo = resultadoRastreo
    ? Math.max(0, ETAPAS_RASTREO.indexOf(resultadoRastreo.etapa_fabricacion))
    : 0;

  const claseCantidadShowcase =
    imagenesCategoria.length === 1
      ? 'lx-count-1'
      : imagenesCategoria.length <= 3
      ? 'lx-count-3'
      : imagenesCategoria.length === 4
      ? 'lx-count-4'
      : 'lx-count-many';

  return {
    menuMovilAbierto,
    setMenuMovilAbierto,
    desplazarASeccion,
    irARastreoYEnfocar,
    iniciarCotizacionConContexto,
    categoriasCatalogo,
    indiceCategoriaSegura,
    categoriaActiva,
    imagenesCategoria,
    claseCantidadShowcase,
    pistaShowcaseRef,
    seleccionarCategoriaCatalogo,
    deslizarShowcaseHorizontal,
    indiceLightbox,
    setIndiceLightbox,
    irLightboxAnterior,
    irLightboxSiguiente,
    indiceSectorActivo,
    setIndiceSectorActivo,
    sectorActualObj,
    seccionCotizarRef,
    widgetFlotanteAbierto,
    setWidgetFlotanteAbierto,
    pasoChat,
    setPasoChat,
    datosChat,
    setDatosChat,
    estadoEnvioChat,
    errorEnvioChat,
    idSolicitudCreada,
    folioCreado,
    enviarSolicitudChatbot,
    reiniciarChatbot,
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
  };
}
