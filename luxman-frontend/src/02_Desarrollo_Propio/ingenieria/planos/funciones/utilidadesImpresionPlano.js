// Utilidades de serialización SVG, descarga de archivos CAD e impresión aislada en hoja horizontal.

export function descargarArchivoPlano({
  contenidoTexto,
  tipoMime,
  extension,
  nombre_cliente,
  diametro_mm,
  longitud_mm,
}) {
  const limpio = (nombre_cliente || "Tanque_Luxman")
    .replace(/[^\p{L}\p{N}_-]+/gu, "_")
    .slice(0, 35);
  const blob = new Blob([contenidoTexto], { type: tipoMime });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `Plano_${limpio}_${diametro_mm}x${longitud_mm}mm.${extension}`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

export function serializarElementoSvg(svgElemento) {
  const serializador = new XMLSerializer();
  let codigoSvg = serializador.serializeToString(svgElemento);
  if (!codigoSvg.includes('xmlns="http://www.w3.org/2000/svg"')) {
    codigoSvg = codigoSvg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return codigoSvg;
}

export function descargarPlanoSvg({ svgElemento, nombre_cliente, diametro_mm, longitud_mm }) {
  if (!svgElemento) return;
  const codigoSvg = serializarElementoSvg(svgElemento);
  const documentoXml = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n${codigoSvg}`;
  descargarArchivoPlano({
    contenidoTexto: documentoXml,
    tipoMime: "image/svg+xml;charset=utf-8",
    extension: "svg",
    nombre_cliente,
    diametro_mm,
    longitud_mm,
  });
}

export function imprimirPlanoHorizontal({ svgElemento, diametro_mm, longitud_mm }) {
  if (!svgElemento) return;

  let codigoSvg = serializarElementoSvg(svgElemento);
  codigoSvg = codigoSvg.replace(/min-width:\s*760px;?/gi, "");

  const iframePrevio = document.getElementById("luxman-iframe-impresion-plano");
  if (iframePrevio) iframePrevio.remove();

  const iframe = document.createElement("iframe");
  iframe.id = "luxman-iframe-impresion-plano";
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const tituloDoc = `Plano_Luxman_${diametro_mm}x${longitud_mm}mm`;
  const docImpresion = iframe.contentWindow?.document;
  if (!docImpresion) return;

  docImpresion.open();
  docImpresion.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>${tituloDoc}</title>
  <style>
    @page {
      size: landscape;
      margin: 8mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      background: #ffffff;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      max-height: 100vh;
      margin: 0 auto;
      page-break-inside: avoid;
      break-inside: avoid;
    }
  </style>
</head>
<body>
  ${codigoSvg}
</body>
</html>`);
  docImpresion.close();

  setTimeout(() => {
    if (!iframe.contentWindow) return;
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  }, 150);
}
