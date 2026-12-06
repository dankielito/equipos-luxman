// Motor puro de cálculo geométrico de tanques, cuantificación de materiales y escalado CAD.
import {
  crearMaterialesIniciales,
  COORDENADAS_BASE_PLANO_SVG,
} from "../parametros/parametrosPlanosTanque";

export function calcularGeometriaTanque({
  modo_calculo,
  radio_m,
  longitud_m,
  litros_deseados,
  tipo_fondo,
  medida_hoja,
  hojasComerciales,
}) {
  const longitudNumero = Math.max(0, parseFloat(longitud_m) || 0);
  const litrosDeseadosNumero = Math.max(0, parseFloat(litros_deseados) || 0);
  const radioManualNumero = Math.max(0, parseFloat(radio_m) || 0);

  const radioCalculado =
    modo_calculo === "por_capacidad"
      ? longitudNumero > 0 && litrosDeseadosNumero > 0
        ? Math.sqrt(litrosDeseadosNumero / 1000 / (Math.PI * longitudNumero))
        : 0
      : radioManualNumero;

  const hayMedidasValidas = radioCalculado > 0 && longitudNumero > 0;
  const diametro_m = hayMedidasValidas ? 2 * radioCalculado : 0;
  const volumen_cilindro_m3 = hayMedidasValidas
    ? Math.PI * Math.pow(radioCalculado, 2) * longitudNumero
    : 0;

  let volumen_fondo_m3 = 0;
  if (hayMedidasValidas) {
    if (tipo_fondo === "Cónico") {
      const alturaCono = 0.25 * diametro_m;
      volumen_fondo_m3 = (1 / 3) * Math.PI * Math.pow(radioCalculado, 2) * alturaCono;
    } else if (tipo_fondo === "Toriesférico") {
      volumen_fondo_m3 = 0.0847 * Math.pow(diametro_m, 3);
    }
  }

  const volumen_total_m3 = hayMedidasValidas ? volumen_cilindro_m3 + volumen_fondo_m3 : 0;
  const litros_tanque = hayMedidasValidas ? volumen_total_m3 * 1000 : 0;
  const perimetro_m = hayMedidasValidas ? Math.PI * diametro_m : 0;
  const area_lamina_m2 = hayMedidasValidas ? perimetro_m * longitudNumero : 0;

  const hojaElegida =
    hojasComerciales.find((h) => h.valor === medida_hoja) || hojasComerciales[0];
  const cantidad_hojas = hayMedidasValidas
    ? Math.max(1, Math.ceil(area_lamina_m2 / hojaElegida.area_m2))
    : 0;

  return {
    longitudNumero,
    litrosDeseadosNumero,
    radioManualNumero,
    radioCalculado,
    hayMedidasValidas,
    diametro_m,
    volumen_cilindro_m3,
    volumen_fondo_m3,
    volumen_total_m3,
    litros_tanque,
    perimetro_m,
    area_lamina_m2,
    cantidad_hojas,
  };
}

export function calcularMaterialesYCostos({ listaMateriales, cantidad_hojas, medida_hoja }) {
  const materialesConSubtotal = listaMateriales.map((mat) => {
    const cantEfectiva = mat.es_lamina
      ? cantidad_hojas
      : Math.max(0, parseFloat(mat.cantidad) || 0);
    const precioEfectivo = Math.max(0, parseFloat(mat.precio_unitario) || 0);
    const subtotal = mat.seleccionado
      ? Math.round(cantEfectiva * precioEfectivo * 100) / 100
      : 0;
    return {
      ...mat,
      cantidad_efectiva: cantEfectiva,
      precio_efectivo: precioEfectivo,
      subtotal,
    };
  });

  const materiales_seleccionados = materialesConSubtotal
    .filter((m) => m.seleccionado && m.concepto.trim() !== "")
    .map((m) => ({
      clave: m.clave,
      concepto: m.es_lamina ? `${m.concepto} (${medida_hoja} m)` : m.concepto.trim(),
      unidad: m.unidad,
      cantidad: m.es_lamina ? Math.max(1, cantidad_hojas) : m.cantidad_efectiva,
      precio_unitario: m.precio_efectivo,
      subtotal: m.subtotal,
    }));

  const costo_total_materiales =
    Math.round(
      materialesConSubtotal.reduce((acc, m) => acc + (m.seleccionado ? m.subtotal : 0), 0) * 100
    ) / 100;

  return {
    materialesConSubtotal,
    materiales_seleccionados,
    costo_total_materiales,
  };
}

export function reconstruirMaterialesDesdeHistorial(materiales_json) {
  if (!Array.isArray(materiales_json) || materiales_json.length === 0) return null;

  const base = crearMaterialesIniciales().map((m) => ({ ...m, seleccionado: false }));
  const extras = [];

  materiales_json.forEach((guardadoMat, idx) => {
    const existente = base.find((b) => b.clave === guardadoMat.clave);
    if (existente) {
      existente.seleccionado = true;
      if (!existente.es_lamina) existente.cantidad = String(guardadoMat.cantidad);
      existente.precio_unitario =
        guardadoMat.precio_unitario > 0 ? String(guardadoMat.precio_unitario) : "";
    } else {
      extras.push({
        clave: guardadoMat.clave || `personalizado_hist_${idx}`,
        concepto: guardadoMat.concepto,
        unidad: guardadoMat.unidad || "pza",
        seleccionado: true,
        es_lamina: false,
        es_personalizado: true,
        cantidad: String(guardadoMat.cantidad || 1),
        precio_unitario:
          guardadoMat.precio_unitario > 0 ? String(guardadoMat.precio_unitario) : "",
      });
    }
  });

  return [...base, ...extras];
}

export function calcularDimensionesPlanoCad({
  radio_m,
  longitud_m,
  diametro_m,
  perimetro_m,
  tipo_fondo,
  materiales_seleccionados = [],
}) {
  const diametro_mm = Math.round((diametro_m || 0) * 1000);
  const radio_mm = Math.round((radio_m || 0) * 1000);
  const longitud_mm = Math.round((longitud_m || 0) * 1000);
  const perimetro_mm = Math.round((perimetro_m || 0) * 1000);

  const altura_fondo_mm =
    tipo_fondo === "Cónico"
      ? Math.round(0.25 * diametro_mm)
      : tipo_fondo === "Toriesférico"
      ? Math.round(0.1935 * diametro_mm)
      : 0;

  const clavesSeleccionadas = new Set(materiales_seleccionados.map((m) => m.clave));
  const textosSeleccionados = materiales_seleccionados.map((m) => m.concepto.toLowerCase());

  const tiene_patas =
    clavesSeleccionadas.has("patas_soportes") ||
    textosSeleccionados.some((t) => t.includes("pata") || t.includes("soporte"));
  const tiene_manway =
    clavesSeleccionadas.has("manway") ||
    textosSeleccionados.some((t) => t.includes("manway") || t.includes("registro hombre"));
  const tiene_boquillas =
    clavesSeleccionadas.has("boquillas") ||
    textosSeleccionados.some(
      (t) => t.includes("boquilla") || t.includes("ferula") || t.includes("férula")
    );
  const tiene_valvula =
    clavesSeleccionadas.has("valvulas") ||
    textosSeleccionados.some((t) => t.includes("valvula") || t.includes("válvula"));

  const alturaPatasMm = tiene_patas ? Math.max(250, Math.round(diametro_mm * 0.32)) : 0;
  const altoTotalModeloMm = Math.max(1, longitud_mm + altura_fondo_mm + alturaPatasMm);
  const anchoModeloMm = Math.max(1, diametro_mm);

  const escalaBruta = Math.min(240 / anchoModeloMm, 330 / altoTotalModeloMm);
  const anchoCilSvg = Math.min(250, Math.max(76, anchoModeloMm * escalaBruta));
  const altoCilSvg = Math.min(300, Math.max(70, longitud_mm * escalaBruta));
  const altoFondoSvg =
    tipo_fondo === "Plano"
      ? 0
      : Math.min(85, Math.max(18, altura_fondo_mm * escalaBruta));
  const altoPatasSvg = tiene_patas
    ? Math.min(80, Math.max(36, alturaPatasMm * escalaBruta))
    : 0;

  const { cxElev, yCentroElev, cxPlanta, cyPlanta } = COORDENADAS_BASE_PLANO_SVG;
  const altoConjuntoSvg = altoCilSvg + altoFondoSvg + altoPatasSvg;
  const yTopCil = yCentroElev - altoConjuntoSvg / 2 + 15;
  const yBotCil = yTopCil + altoCilSvg;
  const xIzqCil = cxElev - anchoCilSvg / 2;
  const xDerCil = cxElev + anchoCilSvg / 2;
  const yBaseFondo = yBotCil + altoFondoSvg;
  const yPiso = yBaseFondo + altoPatasSvg;

  const rPlantaSvg = Math.min(135, Math.max(68, anchoCilSvg * 0.56));
  const extEjePlanta = rPlantaSvg + 28;

  return {
    diametro_mm,
    radio_mm,
    longitud_mm,
    perimetro_mm,
    altura_fondo_mm,
    tiene_patas,
    tiene_manway,
    tiene_boquillas,
    tiene_valvula,
    cxElev,
    anchoCilSvg,
    altoCilSvg,
    altoFondoSvg,
    yTopCil,
    yBotCil,
    xIzqCil,
    xDerCil,
    yBaseFondo,
    yPiso,
    cxPlanta,
    cyPlanta,
    rPlantaSvg,
    extEjePlanta,
  };
}
