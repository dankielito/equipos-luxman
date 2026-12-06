/**
 * Orquestador principal del Dashboard Ejecutivo (/directivo).
 * Consulta los indicadores comerciales y de planta en tiempo real y coordina:
 * 1) Tarjetas KPI superiores, 2) Gráficas SVG por sector y embudo de fabricación,
 * y 3) Calendario filtrable de próximas entregas comprometidas.
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { AlertTriangle, Calculator, RotateCcw } from "lucide-react";
import { URL_METRICAS, SECTORES_DASHBOARD } from "./parametros/parametrosDashboard";
import TarjetasKpiDashboard from "./funciones/TarjetasKpiDashboard";
import GraficasDashboard from "./funciones/GraficasDashboard";
import TablaProximasEntregas from "./funciones/TablaProximasEntregas";

function DashboardEjecutivo({ alCambiarSubmodulo }) {
  const [metricas, setMetricas] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [fecha_limite, setFechaLimite] = useState("");

  const cargarMetricas = useCallback(async (limite = "") => {
    setCargando(true);
    try {
      const query = limite ? `?fecha_limite=${encodeURIComponent(limite)}` : "";
      const respuesta = await fetch(`${URL_METRICAS}${query}`);
      if (!respuesta.ok) {
        throw new Error("No se pudieron consultar las métricas del dashboard.");
      }
      const datos = await respuesta.json();
      setMetricas(datos);
      setError("");
    } catch (err) {
      setError(err.message || "Error de conexión al cargar el Dashboard Ejecutivo.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarMetricas(fecha_limite);
  }, [cargarMetricas, fecha_limite]);

  const sectoresDashboard = useMemo(() => {
    const lista = metricas?.proyectos_por_sector || [];
    return lista.filter((s) => SECTORES_DASHBOARD.includes(s.sector));
  }, [metricas]);

  const maxMontoSector = useMemo(() => {
    if (!sectoresDashboard.length) return 1;
    return Math.max(
      1,
      ...sectoresDashboard.map((s) =>
        Math.max(Number(s.monto_cotizado || 0), Number(s.monto_vendido || 0))
      )
    );
  }, [sectoresDashboard]);

  const maxCantidadSector = useMemo(() => {
    if (!sectoresDashboard.length) return 1;
    return Math.max(
      1,
      ...sectoresDashboard.map((s) => Number(s.cantidad_proyectos || 0))
    );
  }, [sectoresDashboard]);

  const maxEtapa = useMemo(() => {
    if (!metricas?.proyectos_por_etapa?.length) return 1;
    return Math.max(
      1,
      ...metricas.proyectos_por_etapa.map((e) => Number(e.cantidad_proyectos || 0))
    );
  }, [metricas]);

  return (
    <div className="p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-4">
        <div>
          <h3 className="fw-bold text-dark mb-1">Dashboard Ejecutivo</h3>
          <p className="text-secondary small mb-0">
            Indicadores comerciales, carga de fabricación en planta y calendario de entregas en tiempo real.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {alCambiarSubmodulo && (
            <>
              <button
                type="button"
                onClick={() => alCambiarSubmodulo("cotizador")}
                className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
              >
                <Calculator size={15} />
                <span>Calculadora Técnica</span>
              </button>
              <button
                type="button"
                onClick={() => alCambiarSubmodulo("ventas")}
                className="btn btn-primary btn-sm fw-semibold"
              >
                Ir a Ventas y Proyectos
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => cargarMetricas(fecha_limite)}
            disabled={cargando}
            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
          >
            <RotateCcw size={14} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-4">
          <AlertTriangle size={17} />
          <span>{error}</span>
        </div>
      )}

      <TarjetasKpiDashboard metricas={metricas} />

      <GraficasDashboard
        cargando={cargando}
        metricas={metricas}
        sectoresDashboard={sectoresDashboard}
        maxMontoSector={maxMontoSector}
        maxCantidadSector={maxCantidadSector}
        maxEtapa={maxEtapa}
      />

      <TablaProximasEntregas
        cargando={cargando}
        metricas={metricas}
        fecha_limite={fecha_limite}
        setFechaLimite={setFechaLimite}
      />
    </div>
  );
}

export default DashboardEjecutivo;
