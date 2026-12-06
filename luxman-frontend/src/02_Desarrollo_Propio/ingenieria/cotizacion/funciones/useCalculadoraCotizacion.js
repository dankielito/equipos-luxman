// Hook de estado, previsualización y acciones REST de la Calculadora Técnica de Tanques.
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  URL_API_CALCULOS,
  URL_API_CLIENTES,
  PESTANA_INICIAL_COTIZADOR,
  MODO_CALCULO_INICIAL,
  HOJAS_COMERCIALES,
  MEDIDA_HOJA_INICIAL,
  NUEVO_CLIENTE_INICIAL,
} from "../parametros/parametrosCotizacion";
import {
  FONDO_INICIAL_TANQUE,
  crearMaterialesIniciales,
} from "../../planos/parametros/parametrosPlanosTanque";
import {
  calcularGeometriaTanque,
  calcularMaterialesYCostos,
  reconstruirMaterialesDesdeHistorial,
} from "../../planos/funciones/motorCalculoGeometrico";
import { descargarBlobConNombre } from "./helpersCotizacion";

export function useCalculadoraCotizacion() {
  const [pestanaActiva, setPestanaActiva] = useState(PESTANA_INICIAL_COTIZADOR);

  const [modo_calculo, setModoCalculo] = useState(MODO_CALCULO_INICIAL);
  const [radio_m, setRadioM] = useState("");
  const [longitud_m, setLongitudM] = useState("");
  const [litros_deseados, setLitrosDeseados] = useState("");
  const [tipo_fondo, setTipoFondo] = useState(FONDO_INICIAL_TANQUE);
  const [mostrarFormulas, setMostrarFormulas] = useState(false);

  const [medida_hoja, setMedidaHoja] = useState(MEDIDA_HOJA_INICIAL);
  const [listaMateriales, setListaMateriales] = useState(crearMaterialesIniciales);
  const [contadorExtra, setContadorExtra] = useState(1);

  const [clientes, setClientes] = useState([]);
  const [id_cliente, setIdCliente] = useState("");
  const [mostrandoNuevoCliente, setMostrandoNuevoCliente] = useState(false);
  const [nuevoCliente, setNuevoCliente] = useState(NUEVO_CLIENTE_INICIAL);
  const [guardandoCliente, setGuardandoCliente] = useState(false);
  const [eliminandoCliente, setEliminandoCliente] = useState(false);
  const [errorCliente, setErrorCliente] = useState("");
  const [notas, setNotas] = useState("");

  const [guardando, setGuardando] = useState(false);
  const [mensajeError, setMensajeError] = useState("");
  const [ultimoGuardado, setUltimoGuardado] = useState(null);
  const [pestanaHistorial, setPestanaHistorial] = useState("guardados");
  const [historial, setHistorial] = useState([]);
  const [papelera, setPapelera] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(true);
  const [errorHistorial, setErrorHistorial] = useState("");
  const [avisoHistorial, setAvisoHistorial] = useState("");
  const [idDescargandoPdf, setIdDescargandoPdf] = useState(null);

  const geometria = useMemo(
    () =>
      calcularGeometriaTanque({
        modo_calculo,
        radio_m,
        longitud_m,
        litros_deseados,
        tipo_fondo,
        medida_hoja,
        hojasComerciales: HOJAS_COMERCIALES,
      }),
    [modo_calculo, radio_m, longitud_m, litros_deseados, tipo_fondo, medida_hoja]
  );

  useEffect(() => {
    if (!geometria.hayMedidasValidas && pestanaActiva === "planos") {
      setPestanaActiva("calculo");
    }
  }, [geometria.hayMedidasValidas, pestanaActiva]);

  const costeo = useMemo(
    () =>
      calcularMaterialesYCostos({
        listaMateriales,
        cantidad_hojas: geometria.cantidad_hojas,
        medida_hoja,
      }),
    [listaMateriales, geometria.cantidad_hojas, medida_hoja]
  );

  const clienteSeleccionadoObj = useMemo(
    () => clientes.find((c) => String(c.id_cliente) === String(id_cliente)) || null,
    [clientes, id_cliente]
  );

  const cargarClientes = useCallback(async () => {
    try {
      const respuesta = await fetch(URL_API_CLIENTES, { cache: "no-store" });
      if (!respuesta.ok) return;
      const datos = await respuesta.json();
      if (Array.isArray(datos)) setClientes(datos);
    } catch {
      // silencioso si el backend aún no responde localmente
    }
  }, []);

  const cargarHistorial = useCallback(async () => {
    setCargandoHistorial(true);
    try {
      const [resActivos, resPapelera] = await Promise.all([
        fetch(URL_API_CALCULOS),
        fetch(`${URL_API_CALCULOS}/papelera`),
      ]);
      if (!resActivos.ok || !resPapelera.ok) throw new Error();
      const [datosActivos, datosPapelera] = await Promise.all([
        resActivos.json(),
        resPapelera.json(),
      ]);
      setHistorial(Array.isArray(datosActivos) ? datosActivos : []);
      setPapelera(Array.isArray(datosPapelera) ? datosPapelera : []);
      setErrorHistorial("");
    } catch {
      setErrorHistorial("No se pudo conectar con el servidor para cargar el historial de medidas.");
    } finally {
      setCargandoHistorial(false);
    }
  }, []);

  useEffect(() => {
    cargarHistorial();
    const recargarEnFoco = () => {
      if (document.visibilityState === "visible") {
        cargarClientes();
      }
    };
    window.addEventListener("focus", recargarEnFoco);
    document.addEventListener("visibilitychange", recargarEnFoco);
    return () => {
      window.removeEventListener("focus", recargarEnFoco);
      document.removeEventListener("visibilitychange", recargarEnFoco);
    };
  }, [cargarClientes, cargarHistorial]);

  useEffect(() => {
    if (pestanaActiva === "calculo") {
      cargarClientes();
    }
  }, [pestanaActiva, cargarClientes]);

  const cambiarModoCalculo = (nuevoModo) => {
    if (nuevoModo === modo_calculo) return;
    if (
      nuevoModo === "por_capacidad" &&
      geometria.radioManualNumero > 0 &&
      geometria.longitudNumero > 0 &&
      !litros_deseados
    ) {
      const litrosCil =
        Math.PI * Math.pow(geometria.radioManualNumero, 2) * geometria.longitudNumero * 1000;
      setLitrosDeseados(litrosCil.toFixed(0));
    } else if (nuevoModo === "por_medidas" && geometria.radioCalculado > 0) {
      setRadioM(geometria.radioCalculado.toFixed(4));
    }
    setModoCalculo(nuevoModo);
    setMensajeError("");
  };

  const actualizarMaterial = (clave, cambios) => {
    setListaMateriales((prev) =>
      prev.map((item) => (item.clave === clave ? { ...item, ...cambios } : item))
    );
  };

  const agregarMaterialLibre = () => {
    const nuevaClave = `personalizado_${contadorExtra}`;
    setContadorExtra((c) => c + 1);
    setListaMateriales((prev) => [
      ...prev,
      {
        clave: nuevaClave,
        concepto: "",
        unidad: "pza",
        seleccionado: true,
        es_lamina: false,
        es_personalizado: true,
        cantidad: "1",
        precio_unitario: "",
      },
    ]);
  };

  const eliminarMaterialLibre = (clave) => {
    setListaMateriales((prev) => prev.filter((item) => item.clave !== clave));
  };

  function manejarNumeroPositivo(setter) {
    return (evento) => {
      const valor = evento.target.value;
      if (valor === "") {
        setter("");
        setMensajeError("");
        return;
      }
      if (parseFloat(valor) < 0) return;
      setMensajeError("");
      setter(valor);
    };
  }

  function aplicarMedidaReferencia(preset) {
    setModoCalculo("por_medidas");
    setRadioM(preset.radio_m);
    setLongitudM(preset.longitud_m);
    setMensajeError("");
    setUltimoGuardado(null);
  }

  async function manejarGuardarNuevoCliente(evento) {
    evento.preventDefault();
    if (!nuevoCliente.nombre_cliente.trim()) {
      setErrorCliente("Escribe el nombre del cliente.");
      return;
    }

    setGuardandoCliente(true);
    setErrorCliente("");
    try {
      const respuesta = await fetch(URL_API_CLIENTES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre_cliente: nuevoCliente.nombre_cliente.trim() }),
      });

      if (!respuesta.ok) {
        const txt = await respuesta.text();
        throw new Error(txt || "No se pudo registrar el cliente.");
      }

      const creado = await respuesta.json();
      setClientes((prev) => {
        const sinDuplicado = prev.filter((c) => c.id_cliente !== creado.id_cliente);
        return [...sinDuplicado, creado].sort((a, b) =>
          a.nombre_cliente.localeCompare(b.nombre_cliente, "es")
        );
      });
      setIdCliente(String(creado.id_cliente));
      setNuevoCliente(NUEVO_CLIENTE_INICIAL);
      setMostrandoNuevoCliente(false);
    } catch (err) {
      setErrorCliente(err.message || "Error de conexión al guardar el cliente.");
    } finally {
      setGuardandoCliente(false);
    }
  }

  async function manejarEliminarCliente() {
    if (!id_cliente) return;
    const seleccionado = clientes.find((c) => String(c.id_cliente) === String(id_cliente));
    const nombreMostrar = seleccionado?.nombre_cliente || "este cliente";
    if (!window.confirm(`¿Eliminar definitivamente a "${nombreMostrar}" del catálogo de clientes?`)) {
      return;
    }

    setEliminandoCliente(true);
    setErrorCliente("");
    try {
      const respuesta = await fetch(`${URL_API_CLIENTES}/${id_cliente}`, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        const txt = await respuesta.text();
        throw new Error(txt || "No se pudo eliminar el cliente.");
      }

      setClientes((prev) => prev.filter((c) => String(c.id_cliente) !== String(id_cliente)));
      setIdCliente("");
      await cargarHistorial();
    } catch (err) {
      setErrorCliente(err.message || "Error al eliminar el cliente.");
    } finally {
      setEliminandoCliente(false);
    }
  }

  async function manejarGuardarCalculo(evento) {
    evento.preventDefault();

    if (!geometria.hayMedidasValidas) {
      setMensajeError(
        modo_calculo === "por_capacidad"
          ? "Ingresa los litros deseados y la longitud/altura en metros mayores a cero."
          : "Ingresa el radio y la longitud/altura en metros mayores a cero."
      );
      return;
    }

    setGuardando(true);
    setMensajeError("");
    setUltimoGuardado(null);

    const renglonLamina = costeo.materialesConSubtotal.find((m) => m.es_lamina);
    const precioHojaGuardar = renglonLamina ? renglonLamina.precio_efectivo : 0;
    const costoLaminaGuardar =
      renglonLamina && renglonLamina.seleccionado ? renglonLamina.subtotal : 0;

    const payload = {
      id_cliente: id_cliente ? parseInt(id_cliente, 10) : null,
      modo_calculo,
      litros_deseados:
        modo_calculo === "por_capacidad" ? Number(geometria.litrosDeseadosNumero.toFixed(2)) : 0,
      radio_m: Number(geometria.radioCalculado.toFixed(4)),
      longitud_m: Number(geometria.longitudNumero.toFixed(4)),
      tipo_fondo,
      diametro_m: Number(geometria.diametro_m.toFixed(4)),
      volumen_cilindro_m3: Number(geometria.volumen_cilindro_m3.toFixed(4)),
      volumen_fondo_m3: Number(geometria.volumen_fondo_m3.toFixed(4)),
      volumen_total_m3: Number(geometria.volumen_total_m3.toFixed(4)),
      litros_tanque: Number(geometria.litros_tanque.toFixed(2)),
      perimetro_m: Number(geometria.perimetro_m.toFixed(4)),
      area_lamina_m2: Number(geometria.area_lamina_m2.toFixed(4)),
      medida_hoja,
      cantidad_hojas: geometria.cantidad_hojas,
      precio_hoja: Number(precioHojaGuardar.toFixed(2)),
      costo_total_lamina: Number(costoLaminaGuardar.toFixed(2)),
      materiales_json: costeo.materiales_seleccionados,
      costo_total_materiales: Number(costeo.costo_total_materiales.toFixed(2)),
      notas: notas.trim() || null,
    };

    try {
      const respuesta = await fetch(URL_API_CALCULOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!respuesta.ok) {
        const textoError = await respuesta.text();
        throw new Error(textoError || `Error ${respuesta.status}: No se pudieron guardar los datos.`);
      }

      const guardado = await respuesta.json();
      setUltimoGuardado(guardado);
      setPestanaHistorial("guardados");
      setAvisoHistorial("");
      await cargarHistorial();
    } catch (error) {
      if (
        error.name === "TypeError" ||
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError")
      ) {
        setMensajeError("No se pudo conectar con la API de Luxman. Verifica que el backend esté activo.");
      } else {
        setMensajeError(error.message);
      }
    } finally {
      setGuardando(false);
    }
  }

  async function descargarPdfMedidas(id_calculo) {
    setIdDescargandoPdf(id_calculo);
    setMensajeError("");
    try {
      const respuesta = await fetch(`${URL_API_CALCULOS}/${id_calculo}/pdf`);
      if (!respuesta.ok) {
        const texto = await respuesta.text();
        throw new Error(texto || `Error ${respuesta.status} al generar el PDF.`);
      }

      const cabecera = respuesta.headers.get("Content-Disposition") || "";
      const coincidencia = cabecera.match(/filename="?([^";]+)"?/);
      const nombreDescarga = coincidencia
        ? coincidencia[1]
        : `Ficha_Medidas_Luxman_CALC-${String(id_calculo).padStart(5, "0")}.pdf`;

      const archivoBlob = await respuesta.blob();
      descargarBlobConNombre(archivoBlob, nombreDescarga);
    } catch (error) {
      setMensajeError("No se pudo descargar el PDF de medidas: " + error.message);
    } finally {
      setIdDescargandoPdf(null);
    }
  }

  async function moverCalculoAPapelera(item) {
    const etiquetaFolio = `CALC-${String(item.numero_folio || item.id_calculo).padStart(5, "0")}`;
    if (!window.confirm(`¿Deseas mover ${etiquetaFolio} a la papelera?`)) return;

    try {
      const respuesta = await fetch(`${URL_API_CALCULOS}/${item.id_calculo}/eliminar`, {
        method: "PATCH",
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      if (ultimoGuardado?.id_calculo === item.id_calculo) setUltimoGuardado(null);
      setAvisoHistorial(`${etiquetaFolio} movido a la papelera.`);
      await cargarHistorial();
    } catch (error) {
      setErrorHistorial("No se pudo mover a la papelera: " + error.message);
    }
  }

  async function restaurarCalculoDePapelera(item) {
    try {
      const respuesta = await fetch(`${URL_API_CALCULOS}/${item.id_calculo}/restaurar`, {
        method: "PATCH",
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      const restaurado = await respuesta.json();
      const folioNuevo = `CALC-${String(restaurado.numero_folio || restaurado.id_calculo).padStart(5, "0")}`;
      setAvisoHistorial(`Registro restaurado en Guardados como ${folioNuevo}.`);
      await cargarHistorial();
    } catch (error) {
      setErrorHistorial("No se pudo restaurar el registro: " + error.message);
    }
  }

  async function eliminarCalculoDefinitivo(item) {
    const etiquetaFolio = `CALC-${String(item.numero_folio || item.id_calculo).padStart(5, "0")}`;
    if (
      !window.confirm(
        `¿Eliminar ${etiquetaFolio} de forma permanente? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    try {
      const respuesta = await fetch(`${URL_API_CALCULOS}/${item.id_calculo}`, {
        method: "DELETE",
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      setAvisoHistorial(`${etiquetaFolio} eliminado permanentemente.`);
      await cargarHistorial();
    } catch (error) {
      setErrorHistorial("No se pudo eliminar definitivamente: " + error.message);
    }
  }

  function cargarRegistroEnCalculadora(registro, abrirPlanos = false) {
    setModoCalculo("por_medidas");
    setRadioM(String(registro.radio_m));
    setLongitudM(String(registro.longitud_m));
    setTipoFondo(registro.tipo_fondo || FONDO_INICIAL_TANQUE);
    setMedidaHoja(registro.medida_hoja || MEDIDA_HOJA_INICIAL);
    setIdCliente(registro.id_cliente ? String(registro.id_cliente) : "");
    setNotas(registro.notas || "");

    const reconstruidos = reconstruirMaterialesDesdeHistorial(registro.materiales_json);
    if (reconstruidos) {
      setListaMateriales(reconstruidos);
    }

    if (abrirPlanos) {
      setPestanaActiva("planos");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limpiarTodo() {
    setModoCalculo(MODO_CALCULO_INICIAL);
    setRadioM("");
    setLongitudM("");
    setLitrosDeseados("");
    setTipoFondo(FONDO_INICIAL_TANQUE);
    setMedidaHoja(MEDIDA_HOJA_INICIAL);
    setListaMateriales(crearMaterialesIniciales());
    setIdCliente("");
    setNotas("");
    setMensajeError("");
    setUltimoGuardado(null);
    setPestanaActiva(PESTANA_INICIAL_COTIZADOR);
  }

  return {
    pestanaActiva,
    setPestanaActiva,
    modo_calculo,
    cambiarModoCalculo,
    radio_m,
    setRadioM,
    longitud_m,
    setLongitudM,
    litros_deseados,
    setLitrosDeseados,
    tipo_fondo,
    setTipoFondo,
    mostrarFormulas,
    setMostrarFormulas,
    medida_hoja,
    setMedidaHoja,
    geometria,
    costeo,
    actualizarMaterial,
    agregarMaterialLibre,
    eliminarMaterialLibre,
    manejarNumeroPositivo,
    aplicarMedidaReferencia,
    clientes,
    id_cliente,
    setIdCliente,
    clienteSeleccionadoObj,
    cargarClientes,
    mostrandoNuevoCliente,
    setMostrandoNuevoCliente,
    nuevoCliente,
    setNuevoCliente,
    guardandoCliente,
    eliminandoCliente,
    errorCliente,
    setErrorCliente,
    manejarGuardarNuevoCliente,
    manejarEliminarCliente,
    notas,
    setNotas,
    guardando,
    mensajeError,
    ultimoGuardado,
    manejarGuardarCalculo,
    limpiarTodo,
    pestanaHistorial,
    setPestanaHistorial,
    historial,
    papelera,
    cargandoHistorial,
    cargarHistorial,
    errorHistorial,
    avisoHistorial,
    setAvisoHistorial,
    idDescargandoPdf,
    descargarPdfMedidas,
    cargarRegistroEnCalculadora,
    moverCalculoAPapelera,
    restaurarCalculoDePapelera,
    eliminarCalculoDefinitivo,
  };
}
