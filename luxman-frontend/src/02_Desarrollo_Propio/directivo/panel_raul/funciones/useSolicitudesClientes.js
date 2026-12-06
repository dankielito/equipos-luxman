// Hook de estado y acciones REST del submódulo Solicitudes Clientes (SMTP, aprobación, rechazo y papelera).
import { useState, useEffect, useCallback } from 'react';
import { URL_BASE, obtenerTokenAdmin } from '../../../../01_Infraestructura_Integrada/api/api';
import { LIMITE_BYTES_PDF_CORREO } from '../parametros/parametrosPanelRaul';
import {
  obtenerEstadoSolicitud,
  extraerFechaDeseadaIso,
  construirAsuntoYCuerpoCorreo,
} from './helpersPanelRaul';

export function useSolicitudesClientes({ alSesionExpirada }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [papeleraSolicitudes, setPapeleraSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [avisoExito, setAvisoExito] = useState(null);
  const [filtro, setFiltro] = useState('pendientes');
  const [idsFijadasEnVista, setIdsFijadasEnVista] = useState([]);
  const [procesandoIdPapelera, setProcesandoIdPapelera] = useState(null);
  const [modalEliminarSolicitud, setModalEliminarSolicitud] = useState(null);
  const [eliminandoSolicitudDefinitivo, setEliminandoSolicitudDefinitivo] = useState(false);

  const [modalCorreo, setModalCorreo] = useState(null);
  const [pestanaModalCorreo, setPestanaModalCorreo] = useState('mensaje');
  const [modoAdjuntoPdf, setModoAdjuntoPdf] = useState('historial');
  const [historialMemebretes, setHistorialMemebretes] = useState([]);
  const [cargandoMemebretes, setCargandoMemebretes] = useState(false);
  const [busquedaMembrete, setBusquedaMembrete] = useState('');
  const [idMembreteSeleccionado, setIdMembreteSeleccionado] = useState('');
  const [archivoPdfSubido, setArchivoPdfSubido] = useState(null);
  const [urlBlobPdfSubido, setUrlBlobPdfSubido] = useState('');
  const [enviandoCorreo, setEnviandoCorreo] = useState(false);
  const [errorModalCorreo, setErrorModalCorreo] = useState('');

  const [modalAprobar, setModalAprobar] = useState(null);
  const [procesandoAprobacion, setProcesandoAprobacion] = useState(false);
  const [errorModalAprobar, setErrorModalAprobar] = useState('');

  const [solicitudARechazar, setSolicitudARechazar] = useState(null);
  const [procesandoRechazo, setProcesandoRechazo] = useState(false);

  const cabeceras = () => ({
    'Content-Type': 'application/json',
    'X-Admin-Token': obtenerTokenAdmin(),
  });

  const cargar = useCallback(async () => {
    try {
      const [resActivas, resPapelera] = await Promise.all([
        fetch(`${URL_BASE}/api/solicitudes`, { headers: cabeceras() }),
        fetch(`${URL_BASE}/api/solicitudes/papelera`, { headers: cabeceras() }),
      ]);
      if (resActivas.status === 401 || resPapelera.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!resActivas.ok || !resPapelera.ok) throw new Error();
      const [datosActivas, datosPapelera] = await Promise.all([
        resActivas.json(),
        resPapelera.json(),
      ]);
      setSolicitudes(Array.isArray(datosActivas) ? datosActivas : []);
      setPapeleraSolicitudes(Array.isArray(datosPapelera) ? datosPapelera : []);
      setError('');
    } catch {
      setError('No se pudieron cargar las solicitudes. Verifica la conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  }, [alSesionExpirada]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const limpiarBlobPdf = useCallback((urlActual) => {
    if (urlActual) {
      window.URL.revokeObjectURL(urlActual);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (urlBlobPdfSubido) {
        window.URL.revokeObjectURL(urlBlobPdfSubido);
      }
    };
  }, [urlBlobPdfSubido]);

  const cargarHistorialMemebretes = useCallback(async (idPreferido = '') => {
    setCargandoMemebretes(true);
    try {
      const respuesta = await fetch(`${URL_BASE}/api/memebretes`);
      if (!respuesta.ok) throw new Error();
      const datos = await respuesta.json();
      const lista = Array.isArray(datos) ? datos : [];
      setHistorialMemebretes(lista);

      if (idPreferido && lista.some((m) => m.id_documento === idPreferido)) {
        setIdMembreteSeleccionado(idPreferido);
      }
    } catch {
      setHistorialMemebretes([]);
    } finally {
      setCargandoMemebretes(false);
    }
  }, []);

  const cerrarModalRedactarCorreo = () => {
    limpiarBlobPdf(urlBlobPdfSubido);
    setUrlBlobPdfSubido('');
    setArchivoPdfSubido(null);
    setIdMembreteSeleccionado('');
    setBusquedaMembrete('');
    setErrorModalCorreo('');
    setModalCorreo(null);
  };

  const abrirModalRedactarCorreo = (solicitud, opciones = {}) => {
    const { asunto, cuerpo } = construirAsuntoYCuerpoCorreo(solicitud, opciones);
    limpiarBlobPdf(urlBlobPdfSubido);
    setUrlBlobPdfSubido('');
    setArchivoPdfSubido(null);
    setBusquedaMembrete('');
    setPestanaModalCorreo('mensaje');
    setModoAdjuntoPdf('historial');
    const idPrevio = solicitud.id_pdf_cotizacion || '';
    setIdMembreteSeleccionado(idPrevio);
    setErrorModalCorreo('');
    setModalCorreo({
      solicitud,
      asunto,
      cuerpo,
    });
    cargarHistorialMemebretes(idPrevio);
  };

  const manejarSeleccionArchivoPdf = (evento) => {
    const archivo = evento.target.files?.[0];
    setErrorModalCorreo('');
    limpiarBlobPdf(urlBlobPdfSubido);

    if (!archivo) {
      setArchivoPdfSubido(null);
      setUrlBlobPdfSubido('');
      return;
    }

    const esPdf =
      archivo.type === 'application/pdf' || archivo.name.toLowerCase().endsWith('.pdf');
    if (!esPdf) {
      evento.target.value = '';
      setArchivoPdfSubido(null);
      setUrlBlobPdfSubido('');
      setErrorModalCorreo('Selecciona únicamente un archivo en formato .pdf.');
      return;
    }

    if (archivo.size > LIMITE_BYTES_PDF_CORREO) {
      evento.target.value = '';
      setArchivoPdfSubido(null);
      setUrlBlobPdfSubido('');
      setErrorModalCorreo('El archivo PDF no debe exceder 12 MB.');
      return;
    }

    const nuevaUrlBlob = window.URL.createObjectURL(archivo);
    setArchivoPdfSubido(archivo);
    setUrlBlobPdfSubido(nuevaUrlBlob);
  };

  const pdfAdjuntoListo =
    (modoAdjuntoPdf === 'historial' && Boolean(idMembreteSeleccionado)) ||
    (modoAdjuntoPdf === 'subir' && Boolean(archivoPdfSubido));

  const formularioCorreoListo = Boolean(
    modalCorreo &&
      modalCorreo.asunto.trim() &&
      modalCorreo.cuerpo.trim() &&
      pdfAdjuntoListo
  );

  const previsualizarPdfAdjunto = () => {
    if (modoAdjuntoPdf === 'historial' && idMembreteSeleccionado) {
      const urlMongo = `${URL_BASE}/api/memebretes/${encodeURIComponent(
        idMembreteSeleccionado
      )}/pdf`;
      window.open(urlMongo, '_blank', 'noopener,noreferrer');
      return;
    }
    if (modoAdjuntoPdf === 'subir' && urlBlobPdfSubido) {
      window.open(urlBlobPdfSubido, '_blank', 'noopener,noreferrer');
    }
  };

  const memebretesFiltrados = historialMemebretes.filter((m) => {
    const termino = busquedaMembrete.trim().toLowerCase();
    if (!termino) return true;
    const codigoMem = `mem-${String(m.numero_folio || 0).padStart(5, '0')}`;
    const soloFolio = String(m.numero_folio || '');
    const cliente = (m.nombre_cliente || '').toLowerCase();
    return (
      codigoMem.includes(termino) ||
      soloFolio.includes(termino) ||
      cliente.includes(termino)
    );
  });

  const enviarCorreoSmtp = async (evento) => {
    evento.preventDefault();
    if (!modalCorreo) return;

    if (!modalCorreo.asunto.trim()) {
      setPestanaModalCorreo('mensaje');
      setErrorModalCorreo('Ingresa el asunto del correo.');
      return;
    }
    if (!modalCorreo.cuerpo.trim()) {
      setPestanaModalCorreo('mensaje');
      setErrorModalCorreo('Escribe el cuerpo del mensaje para el cliente.');
      return;
    }
    if (!pdfAdjuntoListo) {
      setPestanaModalCorreo('pdf');
      setErrorModalCorreo('Adjunta obligatoriamente la cotización en PDF antes de enviar.');
      return;
    }

    setEnviandoCorreo(true);
    setErrorModalCorreo('');
    try {
      const formData = new FormData();
      formData.append('asunto', modalCorreo.asunto.trim());
      formData.append('mensaje', modalCorreo.cuerpo.trim());

      if (modoAdjuntoPdf === 'historial') {
        formData.append('id_membrete', idMembreteSeleccionado);
      } else if (archivoPdfSubido) {
        formData.append('archivo_pdf', archivoPdfSubido);
      }

      const tokenActual = obtenerTokenAdmin();
      const cabecerasMultipart = tokenActual ? { 'X-Admin-Token': tokenActual } : {};

      const respuesta = await fetch(
        `${URL_BASE}/api/solicitudes/${modalCorreo.solicitud.id_solicitud}/enviar-correo`,
        {
          method: 'POST',
          headers: cabecerasMultipart,
          body: formData,
        }
      );

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        const txt = await respuesta.text();
        let mensajeLimpio = txt;
        try {
          const obj = JSON.parse(txt);
          mensajeLimpio = obj?.detail || obj?.title || txt;
        } catch {
          // respuesta en texto plano
        }
        throw new Error(mensajeLimpio || 'No se pudo enviar el correo por SMTP.');
      }

      const data = await respuesta.json();
      const dest = modalCorreo.solicitud.correo;
      const idSol = modalCorreo.solicitud.id_solicitud;

      if (data?.solicitud) {
        setSolicitudes((prev) =>
          prev.map((item) => (item.id_solicitud === idSol ? data.solicitud : item))
        );
      } else {
        setSolicitudes((prev) =>
          prev.map((item) =>
            item.id_solicitud === idSol
              ? {
                  ...item,
                  correo_cotizacion_enviado: true,
                  fecha_correo_cotizacion: new Date().toISOString(),
                  id_pdf_cotizacion: data?.id_pdf_cotizacion || item.id_pdf_cotizacion,
                }
              : item
          )
        );
      }

      cerrarModalRedactarCorreo();
      setAvisoExito({
        texto: `Correo con cotización PDF enviado correctamente a ${dest}. El botón Aceptar ya está habilitado para esta solicitud.`,
        solicitud: null,
      });
    } catch (err) {
      setErrorModalCorreo(err.message || 'Error al enviar el correo.');
    } finally {
      setEnviandoCorreo(false);
    }
  };

  const abrirModalAprobacion = (solicitud) => {
    const clienteNombre = (solicitud.empresa || '').trim() || solicitud.nombre.trim();
    const nombreSugerido = solicitud.tipo_equipo
      ? `${solicitud.tipo_equipo} — ${clienteNombre}`
      : `Proyecto en acero inoxidable — ${clienteNombre}`;

    setErrorModalAprobar('');
    setModalAprobar({
      solicitud,
      nombre_proyecto: nombreSugerido.slice(0, 200),
      monto_cotizado: '',
      porcentaje_anticipo: '50',
      fecha_compromiso_entrega: extraerFechaDeseadaIso(solicitud.mensaje),
    });
  };

  const confirmarAprobacionSolicitud = async (evento) => {
    evento.preventDefault();
    if (!modalAprobar) return;

    const sol = modalAprobar.solicitud;
    const montoLimpio = modalAprobar.monto_cotizado.toString().trim();
    const montoNum = montoLimpio === '' ? 0 : parseFloat(montoLimpio);
    if (isNaN(montoNum) || montoNum < 0) {
      setErrorModalAprobar('Ingresa un monto cotizado válido (0 o mayor).');
      return;
    }

    const pctNum = parseFloat(modalAprobar.porcentaje_anticipo);
    if (isNaN(pctNum) || pctNum < 0 || pctNum > 100) {
      setErrorModalAprobar('El porcentaje de anticipo debe estar entre 0% y 100%.');
      return;
    }

    setProcesandoAprobacion(true);
    setErrorModalAprobar('');
    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/solicitudes/${sol.id_solicitud}/aprobar`,
        {
          method: 'POST',
          headers: cabeceras(),
          body: JSON.stringify({
            nombre_proyecto: modalAprobar.nombre_proyecto.trim(),
            monto_cotizado: Number(montoNum.toFixed(2)),
            porcentaje_anticipo: pctNum,
            fecha_compromiso_entrega: modalAprobar.fecha_compromiso_entrega || null,
          }),
        }
      );

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        const txt = await respuesta.text();
        throw new Error(txt || 'No se pudo aprobar la solicitud.');
      }

      const data = await respuesta.json();
      const solicitudActualizada = data.solicitud;
      const folioAsignado =
        solicitudActualizada?.folio ||
        solicitudActualizada?.folio_proyecto ||
        data.proyecto?.codigo_folio ||
        '';

      setSolicitudes((prev) =>
        prev.map((item) =>
          item.id_solicitud === sol.id_solicitud ? solicitudActualizada : item
        )
      );
      setIdsFijadasEnVista((prev) =>
        prev.includes(sol.id_solicitud) ? prev : [...prev, sol.id_solicitud]
      );
      setModalAprobar(null);
      setAvisoExito({
        texto: `Solicitud aprobada y registrada en Ventas y Proyectos con el folio ${folioAsignado}.`,
        solicitud: solicitudActualizada,
        folio: folioAsignado,
      });
    } catch (err) {
      setErrorModalAprobar(err.message || 'Error al aprobar la solicitud.');
    } finally {
      setProcesandoAprobacion(false);
    }
  };

  const confirmarRechazoSolicitud = async (abrirCorreoDespues = false) => {
    if (!solicitudARechazar) return;
    const objetivo = solicitudARechazar;
    setProcesandoRechazo(true);
    setError('');

    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/solicitudes/${objetivo.id_solicitud}/rechazar`,
        {
          method: 'PATCH',
          headers: cabeceras(),
        }
      );

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        const txt = await respuesta.text();
        throw new Error(txt || 'No se pudo rechazar la solicitud.');
      }

      const actualizada = await respuesta.json();
      setSolicitudes((prev) =>
        prev.map((item) =>
          item.id_solicitud === objetivo.id_solicitud ? actualizada : item
        )
      );
      setIdsFijadasEnVista((prev) =>
        prev.includes(objetivo.id_solicitud) ? prev : [...prev, objetivo.id_solicitud]
      );
      setSolicitudARechazar(null);

      if (abrirCorreoDespues) {
        abrirModalRedactarCorreo(actualizada, { motivoRechazo: true });
      } else {
        setAvisoExito({
          texto: `La solicitud de ${objetivo.nombre} fue marcada como Rechazada.`,
          solicitud: actualizada,
          esRechazo: true,
        });
      }
    } catch (err) {
      setError(err.message || 'No se pudo rechazar la solicitud.');
    } finally {
      setProcesandoRechazo(false);
    }
  };

  const enviarSolicitudAPapelera = async (solicitud) => {
    setProcesandoIdPapelera(solicitud.id_solicitud);
    setError('');
    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/solicitudes/${solicitud.id_solicitud}/papelera`,
        {
          method: 'PATCH',
          headers: cabeceras(),
        }
      );
      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo mover la solicitud a la papelera.');
      }
      const actualizada = await respuesta.json();
      setSolicitudes((prev) => prev.filter((item) => item.id_solicitud !== solicitud.id_solicitud));
      setIdsFijadasEnVista((prev) => prev.filter((id) => id !== solicitud.id_solicitud));
      setPapeleraSolicitudes((prev) => [actualizada, ...prev]);
      const etiqueta = solicitud.folio || `#${solicitud.id_solicitud}`;
      setAvisoExito({
        texto: `Solicitud ${etiqueta} enviada a la Papelera.`,
        solicitud: null,
      });
    } catch (err) {
      setError(err.message || 'No se pudo enviar la solicitud a la papelera.');
    } finally {
      setProcesandoIdPapelera(null);
    }
  };

  const restaurarSolicitudDePapelera = async (solicitud) => {
    setProcesandoIdPapelera(solicitud.id_solicitud);
    setError('');
    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/solicitudes/${solicitud.id_solicitud}/restaurar`,
        {
          method: 'PATCH',
          headers: cabeceras(),
        }
      );
      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo restaurar la solicitud.');
      }
      const restaurada = await respuesta.json();
      setPapeleraSolicitudes((prev) =>
        prev.filter((item) => item.id_solicitud !== solicitud.id_solicitud)
      );
      setSolicitudes((prev) =>
        [restaurada, ...prev].sort((a, b) => {
          const fa = a.fecha_creacion ? new Date(a.fecha_creacion).getTime() : 0;
          const fb = b.fecha_creacion ? new Date(b.fecha_creacion).getTime() : 0;
          if (fa !== fb) return fb - fa;
          return Number(b.id_solicitud || 0) - Number(a.id_solicitud || 0);
        })
      );
      const etiqueta = restaurada.folio || `#${restaurada.id_solicitud}`;
      setAvisoExito({
        texto: `Solicitud ${etiqueta} restaurada exitosamente.`,
        solicitud: null,
      });
    } catch (err) {
      setError(err.message || 'No se pudo restaurar la solicitud.');
    } finally {
      setProcesandoIdPapelera(null);
    }
  };

  const confirmarEliminacionDefinitivaSolicitud = async () => {
    if (!modalEliminarSolicitud) return;
    setEliminandoSolicitudDefinitivo(true);
    setError('');
    try {
      if (modalEliminarSolicitud.modo === 'vaciar') {
        const respuesta = await fetch(`${URL_BASE}/api/solicitudes/papelera`, {
          method: 'DELETE',
          headers: cabeceras(),
        });
        if (respuesta.status === 401) {
          alSesionExpirada();
          return;
        }
        if (!respuesta.ok) {
          throw new Error((await respuesta.text()) || 'No se pudo vaciar la papelera.');
        }
        setPapeleraSolicitudes([]);
        setModalEliminarSolicitud(null);
        setAvisoExito({
          texto: 'La Papelera de solicitudes fue vaciada permanentemente.',
          solicitud: null,
        });
      } else if (modalEliminarSolicitud.solicitud) {
        const obj = modalEliminarSolicitud.solicitud;
        const respuesta = await fetch(`${URL_BASE}/api/solicitudes/${obj.id_solicitud}`, {
          method: 'DELETE',
          headers: cabeceras(),
        });
        if (respuesta.status === 401) {
          alSesionExpirada();
          return;
        }
        if (!respuesta.ok) {
          throw new Error(
            (await respuesta.text()) || 'No se pudo eliminar definitivamente la solicitud.'
          );
        }
        setPapeleraSolicitudes((prev) =>
          prev.filter((item) => item.id_solicitud !== obj.id_solicitud)
        );
        setModalEliminarSolicitud(null);
        const etiqueta = obj.folio || `#${obj.id_solicitud}`;
        setAvisoExito({
          texto: `Solicitud ${etiqueta} eliminada definitivamente.`,
          solicitud: null,
        });
      }
    } catch (err) {
      setError(err.message || 'Error al eliminar en la papelera.');
    } finally {
      setEliminandoSolicitudDefinitivo(false);
    }
  };

  const conteoPendientes = solicitudes.filter(
    (s) => obtenerEstadoSolicitud(s) === 'PENDIENTE'
  ).length;
  const conteoAprobadas = solicitudes.filter(
    (s) => obtenerEstadoSolicitud(s) === 'APROBADA'
  ).length;
  const conteoRechazadas = solicitudes.filter(
    (s) => obtenerEstadoSolicitud(s) === 'RECHAZADA'
  ).length;

  const visibles =
    filtro === 'papelera'
      ? papeleraSolicitudes
      : solicitudes.filter((s) => {
          if (idsFijadasEnVista.includes(s.id_solicitud)) return true;
          const est = obtenerEstadoSolicitud(s);
          if (filtro === 'pendientes') return est === 'PENDIENTE';
          if (filtro === 'aprobadas') return est === 'APROBADA';
          if (filtro === 'rechazadas') return est === 'RECHAZADA';
          return true;
        });

  const cambiarFiltro = (nuevoFiltro) => {
    setFiltro(nuevoFiltro);
    setIdsFijadasEnVista([]);
  };

  return {
    solicitudes,
    papeleraSolicitudes,
    cargando,
    setCargando,
    error,
    avisoExito,
    setAvisoExito,
    filtro,
    cambiarFiltro,
    setIdsFijadasEnVista,
    cargar,
    conteoPendientes,
    conteoAprobadas,
    conteoRechazadas,
    visibles,
    procesandoIdPapelera,
    enviarSolicitudAPapelera,
    restaurarSolicitudDePapelera,
    modalEliminarSolicitud,
    setModalEliminarSolicitud,
    eliminandoSolicitudDefinitivo,
    confirmarEliminacionDefinitivaSolicitud,
    modalCorreo,
    setModalCorreo,
    pestanaModalCorreo,
    setPestanaModalCorreo,
    modoAdjuntoPdf,
    setModoAdjuntoPdf,
    historialMemebretes,
    memebretesFiltrados,
    cargandoMemebretes,
    busquedaMembrete,
    setBusquedaMembrete,
    idMembreteSeleccionado,
    setIdMembreteSeleccionado,
    archivoPdfSubido,
    manejarSeleccionArchivoPdf,
    pdfAdjuntoListo,
    formularioCorreoListo,
    previsualizarPdfAdjunto,
    enviandoCorreo,
    errorModalCorreo,
    setErrorModalCorreo,
    abrirModalRedactarCorreo,
    cerrarModalRedactarCorreo,
    enviarCorreoSmtp,
    modalAprobar,
    setModalAprobar,
    procesandoAprobacion,
    errorModalAprobar,
    abrirModalAprobacion,
    confirmarAprobacionSolicitud,
    solicitudARechazar,
    setSolicitudARechazar,
    procesandoRechazo,
    confirmarRechazoSolicitud,
  };
}
