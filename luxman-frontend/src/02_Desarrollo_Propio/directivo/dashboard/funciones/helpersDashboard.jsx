// Funciones auxiliares de formato monetario, fechas y semáforo de urgencia del Dashboard.

export const formatearMoneda = (cantidad) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cantidad || 0);

export const formatearFechaCorta = (fechaIso) => {
  if (!fechaIso) return "Sin fecha";
  if (/^\d{4}-\d{2}-\d{2}$/.test(fechaIso)) {
    const [anio, mes, dia] = fechaIso.split("-");
    return `${dia}/${mes}/${anio}`;
  }
  return fechaIso;
};

export function sumarDiasIso(dias) {
  const f = new Date();
  f.setDate(f.getDate() + dias);
  const yyyy = f.getFullYear();
  const mm = String(f.getMonth() + 1).padStart(2, "0");
  const dd = String(f.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function renderBadgeUrgencia(entrega) {
  if (entrega.nivel_alerta === "vencida") {
    const atraso = Math.abs(entrega.dias_restantes || 0);
    return (
      <span className="badge text-bg-danger">
        Vencida ({atraso} {atraso === 1 ? "día" : "días"})
      </span>
    );
  }
  if (entrega.nivel_alerta === "proxima") {
    if (entrega.dias_restantes === 0) {
      return <span className="badge text-bg-danger">Entrega HOY</span>;
    }
    return (
      <span className="badge text-bg-warning text-dark">
        Próxima ({entrega.dias_restantes} {entrega.dias_restantes === 1 ? "día" : "días"})
      </span>
    );
  }
  if (entrega.nivel_alerta === "en_tiempo") {
    return (
      <span className="badge text-bg-success-subtle text-success border border-success-subtle">
        En tiempo ({entrega.dias_restantes} días)
      </span>
    );
  }
  return <span className="badge text-bg-secondary">Sin fecha</span>;
}
