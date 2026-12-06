// Hook de estado y acciones REST para la gestión integral de Ventas y Proyectos.
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  URL_PROYECTOS,
  URL_CLIENTES,
  URL_CALCULOS,
  CATALOGO_REGIMEN_FISCAL,
  CATALOGO_USO_CFDI,
  CATALOGO_FORMA_PAGO,
  TASA_IVA_FACTURA,
  FORMULARIO_PROYECTO_INICIAL,
  FORMULARIO_CIERRE_INICIAL,
  FORMULARIO_FACTURA_INICIAL,
} from "../parametros/parametrosVentasProyectos";
import { filtrarProyectosListado } from "./helpersVentasProyectos";

export function useGestionVentasProyectos({ borradorInicial, alConsumirBorrador }) {
  const [proyectos, setProyectos] = useState([]);
  const [papelera, setPapelera] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [calculos, setCalculos] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const [pestanaVista, setPestanaVista] = useState("activos");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [busquedaTexto, setBusquedaTexto] = useState("");
  const [fechaFiltro, setFechaFiltro] = useState("");
  const [modoFechaFiltro, setModoFechaFiltro] = useState("exacta");
  const [marcaTiempoRef, setMarcaTiempoRef] = useState(() => Date.now());

  const [mostrarFormularioNuevo, setMostrarFormularioNuevo] = useState(false);
  const [guardandoNuevo, setGuardandoNuevo] = useState(false);
  const [formProyecto, setFormProyecto] = useState(FORMULARIO_PROYECTO_INICIAL);

  const [proyectoEnCierre, setProyectoEnCierre] = useState(null);
  const [procesandoCierre, setProcesandoCierre] = useState(false);
  const [errorModalCierre, setErrorModalCierre] = useState("");
  const [formCierre, setFormCierre] = useState(FORMULARIO_CIERRE_INICIAL);

  const [proyectoEnFacturacion, setProyectoEnFacturacion] = useState(null);
  const [procesandoFactura, setProcesandoFactura] = useState(false);
  const [idDescargandoFactura, setIdDescargandoFactura] = useState(null);
  const [errorModalFactura, setErrorModalFactura] = useState("");
  const [formFactura, setFormFactura] = useState(FORMULARIO_FACTURA_INICIAL);

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    try {
      const [resActivos, resPapelera, resClientes, resCalculos] = await Promise.all([
        fetch(URL_PROYECTOS),
        fetch(`${URL_PROYECTOS}/papelera`),
        fetch(URL_CLIENTES),
        fetch(URL_CALCULOS),
      ]);

      if (!resActivos.ok || !resPapelera.ok) {
        throw new Error("No se pudieron consultar los proyectos de venta.");
      }

      const [listaActivos, listaPapelera] = await Promise.all([
        resActivos.json(),
        resPapelera.json(),
      ]);

      setProyectos(Array.isArray(listaActivos) ? listaActivos : []);
      setPapelera(Array.isArray(listaPapelera) ? listaPapelera : []);
      setMarcaTiempoRef(Date.now());

      if (resClientes.ok) {
        const datosCl = await resClientes.json();
        setClientes(Array.isArray(datosCl) ? datosCl : []);
      }
      if (resCalculos.ok) {
        const datosCalc = await resCalculos.json();
        setCalculos(Array.isArray(datosCalc) ? datosCalc : []);
      }

      setError("");
    } catch (err) {
      setError(err.message || "Error de conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  useEffect(() => {
    if (!borradorInicial) return;
    setPestanaVista("activos");
    setMostrarFormularioNuevo(true);
    setFormProyecto({
      id_cliente: borradorInicial.id_cliente ? String(borradorInicial.id_cliente) : "",
      id_solicitud: borradorInicial.id_solicitud || null,
      id_calculo: "",
      nombre_proyecto: borradorInicial.nombre_proyecto || "",
      sector: borradorInicial.sector || "Otro",
      monto_cotizado: "",
    });
    setAviso(
      "Solicitud vinculada. Revisa el nombre del proyecto, vincula un cálculo si lo deseas y asigna el monto cotizado."
    );
    if (alConsumirBorrador) alConsumirBorrador();
  }, [borradorInicial, alConsumirBorrador]);

  const calculoSeleccionadoObj = useMemo(
    () => calculos.find((c) => String(c.id_calculo) === String(formProyecto.id_calculo)) || null,
    [calculos, formProyecto.id_calculo]
  );

  const manejarSeleccionCliente = (idElegido) => {
    const cl = clientes.find((c) => String(c.id_cliente) === String(idElegido));
    setFormProyecto((prev) => ({
      ...prev,
      id_cliente: idElegido,
      sector: cl?.sector || prev.sector,
    }));
  };

  const manejarSeleccionCalculo = (idCalcElegido) => {
    const calc = calculos.find((c) => String(c.id_calculo) === String(idCalcElegido));
    setFormProyecto((prev) => {
      let nombreSugerido = prev.nombre_proyecto;
      if (calc && !nombreSugerido.trim()) {
        const litrosFmt = Math.round(Number(calc.litros_tanque || 0)).toLocaleString("es-MX");
        nombreSugerido = `Tanque ${litrosFmt} L Fondo ${calc.tipo_fondo}`;
      }
      return {
        ...prev,
        id_calculo: idCalcElegido,
        id_cliente: !prev.id_cliente && calc?.id_cliente ? String(calc.id_cliente) : prev.id_cliente,
        nombre_proyecto: nombreSugerido,
      };
    });
  };

  async function manejarCrearProyecto(evento) {
    evento.preventDefault();
    if (!formProyecto.nombre_proyecto.trim()) {
      setError("Ingresa el nombre o descripción del proyecto.");
      return;
    }

    const montoNum = parseFloat(formProyecto.monto_cotizado);
    if (isNaN(montoNum) || montoNum < 0) {
      setError("Ingresa un monto cotizado válido mayor o igual a cero.");
      return;
    }

    setGuardandoNuevo(true);
    setError("");
    try {
      const payload = {
        id_cliente: formProyecto.id_cliente ? parseInt(formProyecto.id_cliente, 10) : null,
        id_solicitud: formProyecto.id_solicitud || null,
        id_calculo: formProyecto.id_calculo ? parseInt(formProyecto.id_calculo, 10) : null,
        nombre_proyecto: formProyecto.nombre_proyecto.trim(),
        sector: formProyecto.sector,
        monto_cotizado: Number(montoNum.toFixed(2)),
      };

      const respuesta = await fetch(URL_PROYECTOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || "No se pudo registrar el proyecto.");
      }

      const creado = await respuesta.json();
      setAviso(`Proyecto creado exitosamente con folio ${creado.codigo_folio}.`);
      setFormProyecto(FORMULARIO_PROYECTO_INICIAL);
      setMostrarFormularioNuevo(false);
      await cargarTodo();
    } catch (err) {
      setError(err.message || "Error al crear el proyecto.");
    } finally {
      setGuardandoNuevo(false);
    }
  }

  function abrirModalCerrarVenta(proyecto) {
    const cl = clientes.find((c) => c.id_cliente === proyecto.id_cliente);
    setProyectoEnCierre(proyecto);
    setErrorModalCierre("");
    setFormCierre({
      porcentaje_anticipo:
        proyecto.porcentaje_anticipo > 0 ? String(proyecto.porcentaje_anticipo) : "50",
      rfc_facturacion: proyecto.rfc_facturacion || cl?.rfc_cliente || "",
      razon_social_facturacion:
        proyecto.razon_social_facturacion || proyecto.nombre_cliente || cl?.nombre_cliente || "",
      fecha_compromiso_entrega: proyecto.fecha_compromiso_entrega || "",
    });
  }

  async function ejecutarAprobacionVenta(evento) {
    evento.preventDefault();
    if (!proyectoEnCierre) return;

    const pct = parseFloat(formCierre.porcentaje_anticipo);
    if (isNaN(pct) || pct < 0 || pct > 100) {
      setErrorModalCierre("El porcentaje de anticipo debe estar entre 0% y 100%.");
      return;
    }

    if (!formCierre.razon_social_facturacion.trim()) {
      setErrorModalCierre("Ingresa la razón social de facturación.");
      return;
    }

    if (!formCierre.fecha_compromiso_entrega) {
      setErrorModalCierre("Selecciona la fecha compromiso de entrega.");
      return;
    }

    setProcesandoCierre(true);
    setErrorModalCierre("");
    try {
      const respuesta = await fetch(
        `${URL_PROYECTOS}/${proyectoEnCierre.id_proyecto}/cerrar-venta`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            estado_venta: "APROBADO",
            porcentaje_anticipo: pct,
            rfc_facturacion: formCierre.rfc_facturacion.trim() || null,
            razon_social_facturacion: formCierre.razon_social_facturacion.trim(),
            fecha_compromiso_entrega: formCierre.fecha_compromiso_entrega,
          }),
        }
      );

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || "No se pudo aprobar la venta.");
      }

      const actualizado = await respuesta.json();
      setAviso(`Venta aprobada para ${actualizado.codigo_folio}. Anticipo registrado correctamente.`);
      setProyectoEnCierre(null);
      await cargarTodo();
    } catch (err) {
      setErrorModalCierre(err.message || "Error al aprobar la venta.");
    } finally {
      setProcesandoCierre(false);
    }
  }

  function abrirModalFacturacion(proyecto) {
    const cl = clientes.find((c) => c.id_cliente === proyecto.id_cliente);
    const estadoFactActual = (proyecto.estado_facturacion || "PENDIENTE").toUpperCase();

    let alcanceSugerido = "FACTURADO_TOTAL";
    if (estadoFactActual === "ANTICIPO_FACTURADO") {
      alcanceSugerido = "ANTICIPO_FACTURADO";
    } else if (
      estadoFactActual === "PENDIENTE" &&
      Number(proyecto.monto_anticipo || 0) > 0 &&
      proyecto.etapa_fabricacion !== "Entregado" &&
      proyecto.etapa_fabricacion !== "Listo para Entrega"
    ) {
      alcanceSugerido = "ANTICIPO_FACTURADO";
    }

    setProyectoEnFacturacion(proyecto);
    setErrorModalFactura("");
    setFormFactura({
      rfc_facturacion: proyecto.rfc_facturacion || cl?.rfc_cliente || "",
      razon_social_facturacion:
        proyecto.razon_social_facturacion || proyecto.nombre_cliente || cl?.nombre_cliente || "",
      regimen_fiscal: proyecto.regimen_fiscal || CATALOGO_REGIMEN_FISCAL[0],
      uso_cfdi: proyecto.uso_cfdi || CATALOGO_USO_CFDI[0],
      metodo_pago:
        proyecto.metodo_pago || (alcanceSugerido === "ANTICIPO_FACTURADO" ? "PPD" : "PUE"),
      forma_pago: proyecto.forma_pago || CATALOGO_FORMA_PAGO[0],
      estado_facturacion: alcanceSugerido,
    });
  }

  async function ejecutarFacturacion(evento) {
    evento.preventDefault();
    if (!proyectoEnFacturacion) return;

    if (!formFactura.rfc_facturacion.trim()) {
      setErrorModalFactura("Ingresa el RFC del receptor para emitir la factura.");
      return;
    }

    if (!formFactura.razon_social_facturacion.trim()) {
      setErrorModalFactura("Ingresa la razón social del receptor.");
      return;
    }

    setProcesandoFactura(true);
    setErrorModalFactura("");
    try {
      const respuesta = await fetch(
        `${URL_PROYECTOS}/${proyectoEnFacturacion.id_proyecto}/facturar`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rfc_facturacion: formFactura.rfc_facturacion.trim().toUpperCase(),
            razon_social_facturacion: formFactura.razon_social_facturacion.trim(),
            regimen_fiscal: formFactura.regimen_fiscal,
            uso_cfdi: formFactura.uso_cfdi,
            metodo_pago: formFactura.metodo_pago,
            forma_pago: formFactura.forma_pago,
            estado_facturacion: formFactura.estado_facturacion,
          }),
        }
      );

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || "No se pudo registrar la factura.");
      }

      const actualizado = await respuesta.json();
      setProyectos((prev) =>
        prev.map((p) => (p.id_proyecto === actualizado.id_proyecto ? actualizado : p))
      );
      setProyectoEnFacturacion(actualizado);
      setAviso(
        `Factura ${actualizado.folio_factura} registrada exitosamente para ${actualizado.codigo_folio}.`
      );
    } catch (err) {
      setErrorModalFactura(err.message || "Error al generar la factura.");
    } finally {
      setProcesandoFactura(false);
    }
  }

  async function descargarFacturaPdf(proyecto) {
    const pestanaNueva = window.open("", "_blank");
    setIdDescargandoFactura(proyecto.id_proyecto);
    setError("");
    try {
      const respuesta = await fetch(`${URL_PROYECTOS}/${proyecto.id_proyecto}/factura-pdf`);
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || "No se pudo generar el PDF de la factura.");
      }

      const blob = await respuesta.blob();
      const urlBlob = URL.createObjectURL(blob);
      const nombreArchivo = `${proyecto.folio_factura || `Factura_${proyecto.codigo_folio}`}.pdf`;

      if (pestanaNueva) {
        pestanaNueva.location.href = urlBlob;
      } else {
        const enlace = document.createElement("a");
        enlace.href = urlBlob;
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";
        enlace.download = nombreArchivo;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
      }

      setTimeout(() => URL.revokeObjectURL(urlBlob), 60000);
    } catch (err) {
      if (pestanaNueva) pestanaNueva.close();
      setError(err.message || "No se pudo descargar el PDF de la factura.");
    } finally {
      setIdDescargandoFactura(null);
    }
  }

  async function rechazarProyecto(proyecto) {
    if (!window.confirm(`¿Marcar el proyecto ${proyecto.codigo_folio} como RECHAZADO?`)) return;
    try {
      const respuesta = await fetch(`${URL_PROYECTOS}/${proyecto.id_proyecto}/cerrar-venta`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado_venta: "RECHAZADO" }),
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      setAviso(`Proyecto ${proyecto.codigo_folio} marcado como RECHAZADO.`);
      await cargarTodo();
    } catch (err) {
      setError("No se pudo actualizar el estado: " + err.message);
    }
  }

  async function cambiarEtapaFabricacion(proyecto, nuevaEtapa) {
    if (nuevaEtapa === proyecto.etapa_fabricacion) return;
    if (nuevaEtapa === "Entregado" && !proyecto.acta_entrega_generada) {
      setError(
        "No se puede marcar como Entregado sin generar antes el Acta de Entrega Logística firmada."
      );
      return;
    }
    try {
      const respuesta = await fetch(`${URL_PROYECTOS}/${proyecto.id_proyecto}/etapa`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ etapa_fabricacion: nuevaEtapa }),
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      const actualizado = await respuesta.json();
      setError("");
      setProyectos((prev) =>
        prev.map((p) => (p.id_proyecto === actualizado.id_proyecto ? actualizado : p))
      );
    } catch (err) {
      setError(err.message || "No se pudo actualizar la etapa de fabricación.");
    }
  }

  async function moverProyectoAPapelera(proyecto) {
    if (!window.confirm(`¿Mover ${proyecto.codigo_folio} a la papelera?`)) return;
    try {
      const respuesta = await fetch(`${URL_PROYECTOS}/${proyecto.id_proyecto}/eliminar`, {
        method: "PATCH",
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      setAviso(`${proyecto.codigo_folio} movido a la papelera.`);
      await cargarTodo();
    } catch (err) {
      setError("Error al mover a la papelera: " + err.message);
    }
  }

  async function restaurarProyecto(proyecto) {
    try {
      const respuesta = await fetch(`${URL_PROYECTOS}/${proyecto.id_proyecto}/restaurar`, {
        method: "PATCH",
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      const restaurado = await respuesta.json();
      setAviso(`Proyecto restaurado como ${restaurado.codigo_folio}.`);
      await cargarTodo();
    } catch (err) {
      setError("Error al restaurar proyecto: " + err.message);
    }
  }

  async function eliminarProyectoDefinitivo(proyecto) {
    if (
      !window.confirm(
        `¿Eliminar definitivamente ${proyecto.codigo_folio}? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }
    try {
      const respuesta = await fetch(`${URL_PROYECTOS}/${proyecto.id_proyecto}`, {
        method: "DELETE",
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      setAviso(`${proyecto.codigo_folio} eliminado permanentemente.`);
      await cargarTodo();
    } catch (err) {
      setError("Error al eliminar proyecto: " + err.message);
    }
  }

  const hayFiltrosBusquedaActivos = Boolean(busquedaTexto.trim() || fechaFiltro);

  const limpiarFiltrosBusqueda = () => {
    setBusquedaTexto("");
    setFechaFiltro("");
  };

  const proyectosFiltrados = useMemo(
    () =>
      filtrarProyectosListado({
        pestanaVista,
        papelera,
        proyectos,
        filtroEstado,
        busquedaTexto,
        fechaFiltro,
        modoFechaFiltro,
        ahoraMs: marcaTiempoRef,
      }),
    [
      pestanaVista,
      papelera,
      proyectos,
      filtroEstado,
      busquedaTexto,
      fechaFiltro,
      modoFechaFiltro,
      marcaTiempoRef,
    ]
  );

  const montoAnticipoCalculadoModal = useMemo(() => {
    if (!proyectoEnCierre) return 0;
    const pct = Math.max(0, Math.min(100, parseFloat(formCierre.porcentaje_anticipo) || 0));
    return Math.round(Number(proyectoEnCierre.monto_cotizado || 0) * (pct / 100) * 100) / 100;
  }, [proyectoEnCierre, formCierre.porcentaje_anticipo]);

  const desgloseFacturaModal = useMemo(() => {
    if (!proyectoEnFacturacion) {
      return { subtotal: 0, iva: 0, total: 0 };
    }
    const base =
      formFactura.estado_facturacion === "ANTICIPO_FACTURADO"
        ? Number(proyectoEnFacturacion.monto_anticipo || 0)
        : Number(proyectoEnFacturacion.monto_cotizado || 0);
    const subtotal = Math.round(base * 100) / 100;
    const iva = Math.round(subtotal * TASA_IVA_FACTURA * 100) / 100;
    const total = Math.round((subtotal + iva) * 100) / 100;
    return { subtotal, iva, total };
  }, [proyectoEnFacturacion, formFactura.estado_facturacion]);

  return {
    proyectos,
    papelera,
    clientes,
    calculos,
    cargando,
    error,
    setError,
    aviso,
    setAviso,
    pestanaVista,
    setPestanaVista,
    filtroEstado,
    setFiltroEstado,
    busquedaTexto,
    setBusquedaTexto,
    fechaFiltro,
    setFechaFiltro,
    modoFechaFiltro,
    setModoFechaFiltro,
    mostrarFormularioNuevo,
    setMostrarFormularioNuevo,
    guardandoNuevo,
    formProyecto,
    setFormProyecto,
    calculoSeleccionadoObj,
    manejarSeleccionCliente,
    manejarSeleccionCalculo,
    manejarCrearProyecto,
    cargarTodo,
    hayFiltrosBusquedaActivos,
    limpiarFiltrosBusqueda,
    proyectosFiltrados,
    proyectoEnCierre,
    setProyectoEnCierre,
    procesandoCierre,
    errorModalCierre,
    formCierre,
    setFormCierre,
    montoAnticipoCalculadoModal,
    abrirModalCerrarVenta,
    ejecutarAprobacionVenta,
    proyectoEnFacturacion,
    setProyectoEnFacturacion,
    procesandoFactura,
    idDescargandoFactura,
    errorModalFactura,
    formFactura,
    setFormFactura,
    desgloseFacturaModal,
    abrirModalFacturacion,
    ejecutarFacturacion,
    descargarFacturaPdf,
    rechazarProyecto,
    cambiarEtapaFabricacion,
    moverProyectoAPapelera,
    restaurarProyecto,
    eliminarProyectoDefinitivo,
  };
}
