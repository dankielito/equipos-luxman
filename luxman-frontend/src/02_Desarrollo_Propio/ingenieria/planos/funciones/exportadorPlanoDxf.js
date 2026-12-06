// Exportador puro en JavaScript de archivos AutoCAD DXF (AC1009 / R12) en milímetros reales Escala 1:1.
import { CAPAS_DXF_R12 } from "../parametros/parametrosPlanosTanque";

export function limpiarTextoDxf(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ");
}

export function generarContenidoDxf({
  diametro_mm,
  radio_mm,
  longitud_mm,
  altura_fondo_mm,
  perimetro_mm,
  tipo_fondo,
  tiene_patas,
  tiene_manway,
  tiene_boquillas,
  tiene_valvula,
  nombre_cliente,
  litros_tanque,
  medida_hoja,
  cantidad_hojas,
}) {
  const lineas = [];
  const par = (codigo, valor) => {
    lineas.push(String(codigo));
    lineas.push(String(valor));
  };

  const f = (num) => Number(num || 0).toFixed(3);

  const lineaDxf = (capa, x1, y1, x2, y2, tipoLinea = "CONTINUOUS") => {
    par(0, "LINE");
    par(8, capa);
    par(6, tipoLinea);
    par(10, f(x1));
    par(20, f(y1));
    par(30, "0.0");
    par(11, f(x2));
    par(21, f(y2));
    par(31, "0.0");
  };

  const circuloDxf = (capa, cx, cy, r, tipoLinea = "CONTINUOUS") => {
    par(0, "CIRCLE");
    par(8, capa);
    par(6, tipoLinea);
    par(10, f(cx));
    par(20, f(cy));
    par(30, "0.0");
    par(40, f(r));
  };

  const arcoDxf = (capa, cx, cy, r, angInicio, angFin) => {
    par(0, "ARC");
    par(8, capa);
    par(10, f(cx));
    par(20, f(cy));
    par(30, "0.0");
    par(40, f(r));
    par(50, f(angInicio));
    par(51, f(angFin));
  };

  const textoDxf = (capa, x, y, altura, contenido) => {
    par(0, "TEXT");
    par(8, capa);
    par(10, f(x));
    par(20, f(y));
    par(30, "0.0");
    par(40, f(altura));
    par(1, limpiarTextoDxf(contenido));
  };

  const rectanguloDxf = (capa, x, y, ancho, alto) => {
    lineaDxf(capa, x, y, x + ancho, y);
    lineaDxf(capa, x + ancho, y, x + ancho, y + alto);
    lineaDxf(capa, x + ancho, y + alto, x, y + alto);
    lineaDxf(capa, x, y + alto, x, y);
  };

  // SECCIÓN HEADER (Unidades en milímetros = 4)
  par(0, "SECTION");
  par(2, "HEADER");
  par(9, "$ACADVER");
  par(1, "AC1009");
  par(9, "$INSUNITS");
  par(70, 4);
  par(0, "ENDSEC");

  // SECCIÓN TABLES (Tipos de línea y Capas técnicas)
  par(0, "SECTION");
  par(2, "TABLES");

  par(0, "TABLE");
  par(2, "LTYPE");
  par(70, 2);

  par(0, "LTYPE");
  par(2, "CONTINUOUS");
  par(70, 0);
  par(3, "Solid line");
  par(72, 65);
  par(73, 0);
  par(40, "0.0");

  par(0, "LTYPE");
  par(2, "CENTER");
  par(70, 0);
  par(3, "Center ____ _ ____ _ ____");
  par(72, 65);
  par(73, 4);
  par(40, "40.0");
  par(49, "25.0");
  par(49, "-5.0");
  par(49, "5.0");
  par(49, "-5.0");

  par(0, "ENDTAB");

  par(0, "TABLE");
  par(2, "LAYER");
  par(70, CAPAS_DXF_R12.length);
  CAPAS_DXF_R12.forEach(([nombre, color, ltype]) => {
    par(0, "LAYER");
    par(2, nombre);
    par(70, 0);
    par(62, color);
    par(6, ltype);
  });
  par(0, "ENDTAB");
  par(0, "ENDSEC");

  // SECCIÓN ENTITIES (Escala Real 1:1 en milímetros)
  par(0, "SECTION");
  par(2, "ENTITIES");

  const escalaTexto = Math.max(25, Math.round(Math.max(diametro_mm, longitud_mm) * 0.03));
  const separacionCota = escalaTexto * 3.2;
  const alturaPatasMm = tiene_patas ? Math.max(250, Math.round(diametro_mm * 0.35)) : 0;

  // 1. VISTA FRONTAL (ELEVACIÓN 1:1)
  const cxElev = radio_mm;
  const yBaseCilindro = alturaPatasMm + altura_fondo_mm;
  const yTopeCilindro = yBaseCilindro + longitud_mm;

  rectanguloDxf("CONTORNO", 0, yBaseCilindro, diametro_mm, longitud_mm);
  lineaDxf("EJES", cxElev, -escalaTexto * 2, cxElev, yTopeCilindro + escalaTexto * 3, "CENTER");

  if (tipo_fondo === "Cónico") {
    lineaDxf("CONTORNO", 0, yBaseCilindro, cxElev, yBaseCilindro - altura_fondo_mm);
    lineaDxf("CONTORNO", diametro_mm, yBaseCilindro, cxElev, yBaseCilindro - altura_fondo_mm);
  } else if (tipo_fondo === "Toriesférico") {
    const rc = diametro_mm;
    const cyCorona = yBaseCilindro - altura_fondo_mm + rc;
    const medioAngulo = (Math.asin(Math.min(0.98, radio_mm / rc)) * 180) / Math.PI;
    arcoDxf("CONTORNO", cxElev, cyCorona, rc, 270 - medioAngulo, 270 + medioAngulo);
    const yUnion = cyCorona - rc * Math.cos((medioAngulo * Math.PI) / 180);
    lineaDxf("CONTORNO", 0, yBaseCilindro, 0, yUnion);
    lineaDxf("CONTORNO", diametro_mm, yBaseCilindro, diametro_mm, yUnion);
  }

  if (tiene_patas) {
    const anchoPata = Math.max(40, Math.round(diametro_mm * 0.045));
    const xPataIzq = Math.round(diametro_mm * 0.12);
    const xPataDer = diametro_mm - xPataIzq - anchoPata;
    rectanguloDxf("ACCESORIOS", xPataIzq, 0, anchoPata, yBaseCilindro);
    rectanguloDxf("ACCESORIOS", xPataDer, 0, anchoPata, yBaseCilindro);
    rectanguloDxf(
      "ACCESORIOS",
      xPataIzq - anchoPata * 0.5,
      0,
      anchoPata * 2,
      Math.max(12, anchoPata * 0.25)
    );
    rectanguloDxf(
      "ACCESORIOS",
      xPataDer - anchoPata * 0.5,
      0,
      anchoPata * 2,
      Math.max(12, anchoPata * 0.25)
    );
  }

  if (tiene_valvula) {
    const ySalida = yBaseCilindro - altura_fondo_mm;
    const largoTubo = Math.max(80, Math.round(diametro_mm * 0.08));
    lineaDxf("ACCESORIOS", cxElev - 20, ySalida, cxElev - 20, ySalida - largoTubo);
    lineaDxf("ACCESORIOS", cxElev + 20, ySalida, cxElev + 20, ySalida - largoTubo);
    lineaDxf("ACCESORIOS", cxElev - 45, ySalida - largoTubo, cxElev + 45, ySalida - largoTubo);
  }

  const yCotaDiametro = yTopeCilindro + separacionCota;
  lineaDxf("COTAS", 0, yTopeCilindro + 20, 0, yCotaDiametro + escalaTexto * 0.6);
  lineaDxf("COTAS", diametro_mm, yTopeCilindro + 20, diametro_mm, yCotaDiametro + escalaTexto * 0.6);
  lineaDxf("COTAS", 0, yCotaDiametro, diametro_mm, yCotaDiametro);
  textoDxf(
    "COTAS",
    cxElev - escalaTexto * 3.2,
    yCotaDiametro + escalaTexto * 0.35,
    escalaTexto,
    `DIA A = ${diametro_mm} mm`
  );

  const xCotaAltura = -separacionCota;
  lineaDxf("COTAS", -20, yBaseCilindro, xCotaAltura - escalaTexto * 0.6, yBaseCilindro);
  lineaDxf("COTAS", -20, yTopeCilindro, xCotaAltura - escalaTexto * 0.6, yTopeCilindro);
  lineaDxf("COTAS", xCotaAltura, yBaseCilindro, xCotaAltura, yTopeCilindro);
  textoDxf(
    "COTAS",
    xCotaAltura - escalaTexto * 6.5,
    (yBaseCilindro + yTopeCilindro) / 2,
    escalaTexto,
    `B = ${longitud_mm} mm`
  );

  textoDxf("CAJETIN", 0, -escalaTexto * 3.5, escalaTexto * 1.1, "VISTA FRONTAL (ELEVACION 1:1)");

  // 2. VISTA SUPERIOR (PLANTA 1:1)
  const cxPlanta = diametro_mm + Math.max(diametro_mm * 1.2, 800) + radio_mm;
  const cyPlanta = yBaseCilindro + longitud_mm / 2;
  const extEje = radio_mm * 1.22;

  circuloDxf("CONTORNO", cxPlanta, cyPlanta, radio_mm);
  lineaDxf("EJES", cxPlanta - extEje, cyPlanta, cxPlanta + extEje, cyPlanta, "CENTER");
  lineaDxf("EJES", cxPlanta, cyPlanta - extEje, cxPlanta, cyPlanta + extEje, "CENTER");

  textoDxf("COTAS", cxPlanta + extEje + 20, cyPlanta - escalaTexto * 0.4, escalaTexto * 0.85, "0 deg");
  textoDxf("COTAS", cxPlanta - escalaTexto * 1.2, cyPlanta + extEje + 25, escalaTexto * 0.85, "90 deg");
  textoDxf(
    "COTAS",
    cxPlanta - extEje - escalaTexto * 4.5,
    cyPlanta - escalaTexto * 0.4,
    escalaTexto * 0.85,
    "180 deg"
  );
  textoDxf(
    "COTAS",
    cxPlanta - escalaTexto * 1.5,
    cyPlanta - extEje - escalaTexto * 1.4,
    escalaTexto * 0.85,
    "270 deg"
  );

  if (tiene_manway) {
    const rManway = Math.min(225, Math.max(120, Math.round(radio_mm * 0.32)));
    const distManway = radio_mm * 0.48;
    circuloDxf("ACCESORIOS", cxPlanta - distManway * 0.7, cyPlanta + distManway * 0.7, rManway);
  }

  if (tiene_boquillas) {
    const rBoq = Math.max(25, Math.min(76, Math.round(radio_mm * 0.1)));
    const distBoq = radio_mm * 0.65;
    circuloDxf("ACCESORIOS", cxPlanta + distBoq, cyPlanta, rBoq);
    circuloDxf("ACCESORIOS", cxPlanta, cyPlanta + distBoq, rBoq);
    circuloDxf("ACCESORIOS", cxPlanta, cyPlanta - distBoq, rBoq);
  }

  textoDxf(
    "CAJETIN",
    cxPlanta - radio_mm,
    cyPlanta - extEje - escalaTexto * 3.5,
    escalaTexto * 1.1,
    "VISTA SUPERIOR (PLANTA 1:1)"
  );

  // 3. DESARROLLO DE LÁMINA 1:1 (P x L)
  const xDes = cxPlanta + radio_mm + Math.max(600, diametro_mm * 0.6);
  const yDes = yBaseCilindro;
  rectanguloDxf("DESARROLLO", xDes, yDes, perimetro_mm, longitud_mm);
  textoDxf(
    "DESARROLLO",
    xDes,
    yDes - escalaTexto * 2.2,
    escalaTexto,
    `DESARROLLO DE LAMINA 1:1 (${perimetro_mm} x ${longitud_mm} mm | ${cantidad_hojas} hojas ${medida_hoja})`
  );

  // 4. CAJETÍN TÉCNICO
  const anchoCajetin = Math.max(1800, diametro_mm * 2.2);
  const altoCajetin = escalaTexto * 8;
  const yCajetin = -escalaTexto * 6 - altoCajetin;
  rectanguloDxf("CAJETIN", 0, yCajetin, anchoCajetin, altoCajetin);
  textoDxf(
    "CAJETIN",
    escalaTexto,
    yCajetin + altoCajetin - escalaTexto * 2,
    escalaTexto * 1.2,
    "EQUIPOS INOXIDABLES LUXMAN - PLANO PARAMETRICO 1:1"
  );
  textoDxf(
    "CAJETIN",
    escalaTexto,
    yCajetin + altoCajetin - escalaTexto * 3.8,
    escalaTexto * 0.9,
    `CLIENTE: ${nombre_cliente || "INGENIERIA INTERNA"}`
  );
  textoDxf(
    "CAJETIN",
    escalaTexto,
    yCajetin + altoCajetin - escalaTexto * 5.4,
    escalaTexto * 0.9,
    `MEDIDAS: DIA A = ${diametro_mm} mm | ALTURA B = ${longitud_mm} mm | FONDO: ${tipo_fondo}`
  );
  textoDxf(
    "CAJETIN",
    escalaTexto,
    yCajetin + altoCajetin - escalaTexto * 7.0,
    escalaTexto * 0.9,
    `VOLUMEN TOTAL: ${Number(litros_tanque || 0).toFixed(2)} L | DESARROLLO: ${perimetro_mm} x ${longitud_mm} mm`
  );

  par(0, "ENDSEC");
  par(0, "EOF");

  return lineas.join("\r\n");
}
