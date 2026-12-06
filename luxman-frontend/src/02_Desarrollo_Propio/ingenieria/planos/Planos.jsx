/**
 * Orquestador principal del Plano Técnico Paramétrico (CAD 1:1).
 * Renderiza el marco técnico ISO en SVG (Elevación, Planta y Cajetín) y ejecuta
 * la impresión horizontal en PDF, exportación .DXF R12 (1:1 mm) y descarga .SVG.
 */
import { useRef } from "react";
import { FileText, Download, CheckCircle2 } from "lucide-react";
import { calcularDimensionesPlanoCad } from "./funciones/motorCalculoGeometrico";
import { generarContenidoDxf } from "./funciones/exportadorPlanoDxf";
import {
  descargarArchivoPlano,
  descargarPlanoSvg,
  imprimirPlanoHorizontal,
} from "./funciones/utilidadesImpresionPlano";
import MarcoIsoPlanoSvg from "./funciones/MarcoIsoPlanoSvg";
import VistaElevacionSvg from "./funciones/VistaElevacionSvg";
import VistaPlantaYCajetinSvg from "./funciones/VistaPlantaYCajetinSvg";

function Planos({
  radio_m,
  longitud_m,
  diametro_m,
  volumen_total_m3,
  litros_tanque,
  perimetro_m,
  area_lamina_m2,
  medida_hoja,
  cantidad_hojas,
  tipo_fondo,
  materiales_seleccionados = [],
  nombre_cliente,
}) {
  const svgRef = useRef(null);

  const dims = calcularDimensionesPlanoCad({
    radio_m,
    longitud_m,
    diametro_m,
    perimetro_m,
    tipo_fondo,
    materiales_seleccionados,
  });

  const clienteMostrar = nombre_cliente || "INGENIERÍA INTERNA (SIN CLIENTE ASIGNADO)";
  const fechaHoy = new Date().toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const manejarDescargarDxf = () => {
    const dxf = generarContenidoDxf({
      ...dims,
      tipo_fondo,
      nombre_cliente: clienteMostrar,
      litros_tanque,
      medida_hoja,
      cantidad_hojas,
    });
    descargarArchivoPlano({
      contenidoTexto: dxf,
      tipoMime: "application/dxf",
      extension: "dxf",
      nombre_cliente,
      diametro_mm: dims.diametro_mm,
      longitud_mm: dims.longitud_mm,
    });
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3 p-3 bg-white rounded-3 border shadow-sm">
        <div>
          <h5 className="fw-bold text-dark mb-0">Plano Técnico Paramétrico (CAD)</h5>
          <small className="text-secondary">
            Generado en tiempo real • Cotas en milímetros • Exportación directa Escala 1:1 para AutoCAD / LibreCAD
          </small>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              imprimirPlanoHorizontal({
                svgElemento: svgRef.current,
                diametro_mm: dims.diametro_mm,
                longitud_mm: dims.longitud_mm,
              })
            }
            className="btn btn-success fw-semibold d-inline-flex align-items-center gap-2"
          >
            <FileText size={17} />
            <span>Imprimir / Guardar Plano PDF</span>
          </button>

          <button
            type="button"
            onClick={manejarDescargarDxf}
            className="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2"
          >
            <FileText size={17} />
            <span>Descargar Plano .DXF (Escala 1:1)</span>
          </button>

          <button
            type="button"
            onClick={() =>
              descargarPlanoSvg({
                svgElemento: svgRef.current,
                nombre_cliente,
                diametro_mm: dims.diametro_mm,
                longitud_mm: dims.longitud_mm,
              })
            }
            className="btn btn-outline-dark fw-semibold d-inline-flex align-items-center gap-2"
          >
            <Download size={17} />
            <span>Descargar Plano .SVG</span>
          </button>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3 small no-imprimir-plano">
        <span className="badge text-bg-light border text-dark">
          Ø A = {dims.diametro_mm.toLocaleString("es-MX")} mm
        </span>
        <span className="badge text-bg-light border text-dark">
          Altura cuerpo B = {dims.longitud_mm.toLocaleString("es-MX")} mm
        </span>
        <span className="badge text-bg-light border text-dark">
          Fondo: {tipo_fondo} {dims.altura_fondo_mm > 0 ? `(h = ${dims.altura_fondo_mm} mm)` : ""}
        </span>
        {dims.tiene_patas && (
          <span className="badge text-bg-success-subtle text-success border border-success-subtle d-inline-flex align-items-center gap-1">
            <CheckCircle2 size={12} /> Con patas/soportes estructurales
          </span>
        )}
        {dims.tiene_manway && (
          <span className="badge text-bg-primary-subtle text-primary border border-primary-subtle">
            Con registro hombre (Manway)
          </span>
        )}
        {dims.tiene_boquillas && (
          <span className="badge text-bg-primary-subtle text-primary border border-primary-subtle">
            Con boquillas Clamp/NPT
          </span>
        )}
      </div>

      <div
        id="luxman-area-impresion-plano"
        className="bg-white border rounded-3 shadow-sm p-2 p-md-3 overflow-auto"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 1100 760"
          className="w-100 h-auto d-block"
          style={{ minWidth: "760px", background: "#ffffff", fontFamily: "Arial, Helvetica, sans-serif" }}
        >
          <MarcoIsoPlanoSvg />
          <VistaElevacionSvg dims={dims} tipo_fondo={tipo_fondo} />
          <VistaPlantaYCajetinSvg
            dims={dims}
            clienteMostrar={clienteMostrar}
            fechaHoy={fechaHoy}
            volumen_total_m3={volumen_total_m3}
            litros_tanque={litros_tanque}
            area_lamina_m2={area_lamina_m2}
            medida_hoja={medida_hoja}
            cantidad_hojas={cantidad_hojas}
            tipo_fondo={tipo_fondo}
          />
        </svg>
      </div>
    </div>
  );
}

export default Planos;
