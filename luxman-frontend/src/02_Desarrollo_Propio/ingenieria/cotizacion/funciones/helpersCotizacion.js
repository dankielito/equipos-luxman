// Funciones auxiliares de formato numérico, monetario, fechas y validación de teclado.
import { TECLAS_NUMERICAS_BLOQUEADAS } from "../parametros/parametrosCotizacion";

export const formatearMoneda = (cantidad) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cantidad || 0);

export const formatearMedida = (valor, decimales = 4) =>
  Number(valor || 0).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimales,
  });

export const formatearFecha = (fechaIso) => {
  if (!fechaIso) return "—";
  const normalizada = fechaIso.endsWith("Z") ? fechaIso : `${fechaIso}Z`;
  return new Date(normalizada).toLocaleString("es-MX", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

export function bloquearTeclasInvalidas(evento) {
  if (TECLAS_NUMERICAS_BLOQUEADAS.includes(evento.key)) {
    evento.preventDefault();
  }
}

export function descargarBlobConNombre(archivoBlob, nombreDescarga) {
  const urlTemporal = URL.createObjectURL(archivoBlob);
  const enlace = document.createElement("a");
  enlace.href = urlTemporal;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  enlace.download = nombreDescarga;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(urlTemporal), 60000);
}
