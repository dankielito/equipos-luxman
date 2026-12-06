/**
 * Hook de estado y operaciones de negocio del módulo de Acta de Entrega Logística.
 * Coordina carga de proyectos/actas, preselección externa, registro con firma PNG y descarga PDF.
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { obtenerTokenAdmin } from "../../../01_Infraestructura_Integrada/api/api";
import {
  URL_ACTAS,
  URL_PROYECTOS,
  ESTADO_INICIAL_ACTA,
  CONFIG_CANVAS_FIRMA,
  REGLAS_VALIDACION_ACTA,
  TEXTOS_ACTA_LOGISTICA,
} from "../parametros/parametrosActaLogistica";
import {
  filtrarYOrdenarProyectosElegibles,
  solicitarDescargaPdfActa,
} from "./helpersActaLogistica";
import { useFirmaCanvas } from "./useFirmaCanvas";

export function useActaEntregaLogistica({
  idProyectoPreseleccionado,
  alConsumirPreseleccion,
}) {
  const {
    lienzoRef,
    hayFirma,
    empezarFirma,
    dibujarFirma,
    terminarFirma,
    limpiarFirma,
  } = useFirmaCanvas();

  const [proyectosPendientes, setProyectosPendientes] = useState([]);
  const [actas, setActas] = useState([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);

  const [datosActa, setDatosActa] = useState(ESTADO_INICIAL_ACTA);
  const [guardando, setGuardando] = useState(false);
  const [mensajeError, setMensajeError] = useState("");
  const [actaRecienGuardada, setActaRecienGuardada] = useState(null);
  const [actaVistaFirma, setActaVistaFirma] = useState(null);
  const [idDescargandoPdf, setIdDescargandoPdf] = useState(null);

  const actualizarCampoActa = useCallback((campo, valor) => {
    setDatosActa((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const descargarPdfActa = async (acta) => {
    setIdDescargandoPdf(acta.id_acta);
    setMensajeError("");
    try {
      await solicitarDescargaPdfActa(acta);
    } catch (err) {
      setMensajeError("No se pudo abrir/descargar el PDF del acta: " + err.message);
    } finally {
      setIdDescargandoPdf(null);
    }
  };

  const cargarDatos = useCallback(async () => {
    setCargandoDatos(true);
    try {
      const [resProyectos, resActas] = await Promise.all([
        fetch(URL_PROYECTOS),
        fetch(URL_ACTAS),
      ]);

      if (resProyectos.ok) {
        const todosProyectos = await resProyectos.json();
        setProyectosPendientes(filtrarYOrdenarProyectosElegibles(todosProyectos));
      }

      if (resActas.ok) {
        const listaActas = await resActas.json();
        setActas(Array.isArray(listaActas) ? listaActas : []);
      }
    } catch {
      setMensajeError(TEXTOS_ACTA_LOGISTICA.errorConexionCarga);
    } finally {
      setCargandoDatos(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  useEffect(() => {
    if (idProyectoPreseleccionado == null || cargandoDatos) return;
    const idTexto = String(idProyectoPreseleccionado);
    const existe = proyectosPendientes.some((p) => String(p.id_proyecto) === idTexto);
    if (existe) {
      setDatosActa((prev) => ({ ...prev, id_proyecto: idTexto }));
      setMensajeError("");
      setActaRecienGuardada(null);
    }
    if (alConsumirPreseleccion) {
      alConsumirPreseleccion();
    }
  }, [idProyectoPreseleccionado, cargandoDatos, proyectosPendientes, alConsumirPreseleccion]);

  const proyectosPaso4 = useMemo(
    () =>
      proyectosPendientes.filter(
        (p) => p.etapa_fabricacion === REGLAS_VALIDACION_ACTA.etapaPrioritaria
      ),
    [proyectosPendientes]
  );

  const proyectosEnProceso = useMemo(
    () =>
      proyectosPendientes.filter(
        (p) => p.etapa_fabricacion !== REGLAS_VALIDACION_ACTA.etapaPrioritaria
      ),
    [proyectosPendientes]
  );

  const puedeConfirmarActa = Boolean(
    datosActa.id_proyecto && datosActa.nombre_receptor.trim() && hayFirma
  );

  const proyectoSeleccionadoObj = useMemo(
    () =>
      proyectosPendientes.find(
        (p) => String(p.id_proyecto) === String(datosActa.id_proyecto)
      ) || null,
    [proyectosPendientes, datosActa.id_proyecto]
  );

  const registrarActa = async (evento) => {
    evento.preventDefault();

    if (!datosActa.id_proyecto) {
      setMensajeError(TEXTOS_ACTA_LOGISTICA.errorProyectoRequerido);
      return;
    }
    if (!datosActa.nombre_receptor.trim()) {
      setMensajeError(TEXTOS_ACTA_LOGISTICA.errorReceptorRequerido);
      return;
    }
    if (!hayFirma || !lienzoRef.current) {
      setMensajeError(TEXTOS_ACTA_LOGISTICA.errorFirmaRequerida);
      return;
    }

    setGuardando(true);
    setMensajeError("");
    setActaRecienGuardada(null);

    const firma_base64 = lienzoRef.current.toDataURL(
      CONFIG_CANVAS_FIRMA.formatoExportacion
    );

    try {
      const tokenDirectivo = obtenerTokenAdmin();
      const respuesta = await fetch(URL_ACTAS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(tokenDirectivo ? { "X-Admin-Token": tokenDirectivo } : {}),
        },
        body: JSON.stringify({
          id_proyecto: parseInt(datosActa.id_proyecto, 10),
          nombre_receptor: datosActa.nombre_receptor.trim(),
          puesto_receptor: datosActa.puesto_receptor.trim() || null,
          observaciones: datosActa.observaciones.trim() || null,
          firma_base64,
        }),
      });

      if (!respuesta.ok) {
        throw new Error(
          (await respuesta.text()) || TEXTOS_ACTA_LOGISTICA.errorGuardarActa
        );
      }

      const guardada = await respuesta.json();
      setActaRecienGuardada(guardada);
      setDatosActa(ESTADO_INICIAL_ACTA);
      limpiarFirma();
      await Promise.all([descargarPdfActa(guardada), cargarDatos()]);
    } catch (err) {
      setMensajeError(err.message || "Error al guardar el acta de entrega.");
    } finally {
      setGuardando(false);
    }
  };

  return {
    lienzoRef,
    hayFirma,
    empezarFirma,
    dibujarFirma,
    terminarFirma,
    limpiarFirma,
    proyectosPendientes,
    proyectosPaso4,
    proyectosEnProceso,
    proyectoSeleccionadoObj,
    actas,
    cargandoDatos,
    datosActa,
    actualizarCampoActa,
    guardando,
    mensajeError,
    setMensajeError,
    actaRecienGuardada,
    setActaRecienGuardada,
    actaVistaFirma,
    setActaVistaFirma,
    idDescargandoPdf,
    puedeConfirmarActa,
    cargarDatos,
    descargarPdfActa,
    registrarActa,
  };
}
