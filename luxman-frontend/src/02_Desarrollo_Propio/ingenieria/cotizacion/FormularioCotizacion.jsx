/**
 * Orquestador principal de la Calculadora Técnica de Tanques Inoxidables.
 * Coordina las pestañas de 1) Cálculo y Materiales (dimensionamiento geométrico,
 * tabla de costeo, cliente/guardado e historial) y 2) Planos y Diseño CAD 1:1.
 */
import { motion } from "framer-motion";
import { ArrowLeft, Calculator, Layers, ShieldCheck } from "lucide-react";
import "../../landing/pagina_principal/css/LandingPage.css";
import Planos from "../planos/Planos";
import TablaCosteoMateriales from "../planos/funciones/TablaCosteoMateriales";
import { useCalculadoraCotizacion } from "./funciones/useCalculadoraCotizacion";
import BloqueDimensionamientoGeometrico from "./funciones/BloqueDimensionamientoGeometrico";
import BloqueClienteYGuardado from "./funciones/BloqueClienteYGuardado";
import HistorialCalculosTanques from "./funciones/HistorialCalculosTanques";

function FormularioCotizacion({ alVolver }) {
  const vm = useCalculadoraCotizacion();
  const { geometria, costeo } = vm;

  return (
    <div className="p-3 p-md-4">
      <div className="mx-auto" style={{ maxWidth: "1120px" }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-imprimir-plano">
          <div>
            <h3 className="fw-bold text-dark mb-1">
              Calculadora Técnica de Tanques Inoxidables
            </h3>
            <p className="text-secondary small mb-0">
              Dimensionamiento geométrico, cuantificación de lámina/materiales y generación de planos CAD 1:1.
            </p>
          </div>
          {alVolver && (
            <button
              type="button"
              onClick={alVolver}
              className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
            >
              <ArrowLeft size={15} />
              <span>Volver</span>
            </button>
          )}
        </div>

        <ul className="nav nav-tabs mb-4 border-bottom">
          <li className="nav-item">
            <button
              type="button"
              onClick={() => vm.setPestanaActiva("calculo")}
              className={`nav-link d-inline-flex align-items-center gap-2 fw-semibold ${
                vm.pestanaActiva === "calculo" ? "active text-primary" : "text-secondary"
              }`}
            >
              <Calculator size={16} />
              <span>1. Cálculo y Materiales</span>
            </button>
          </li>
          <li
            className="nav-item"
            title={
              geometria.hayMedidasValidas
                ? "Ver plano técnico paramétrico y exportar DXF/SVG"
                : "Ingresa medidas válidas (radio y longitud) para habilitar los planos"
            }
          >
            <button
              type="button"
              disabled={!geometria.hayMedidasValidas}
              onClick={() => geometria.hayMedidasValidas && vm.setPestanaActiva("planos")}
              className={`nav-link d-inline-flex align-items-center gap-2 fw-semibold ${
                vm.pestanaActiva === "planos"
                  ? "active text-primary"
                  : geometria.hayMedidasValidas
                  ? "text-dark"
                  : "disabled text-muted"
              }`}
              style={{ cursor: geometria.hayMedidasValidas ? "pointer" : "not-allowed" }}
            >
              {geometria.hayMedidasValidas ? <Layers size={16} /> : <ShieldCheck size={15} />}
              <span>2. Planos y Diseño</span>
              {!geometria.hayMedidasValidas && (
                <span className="badge text-bg-secondary fw-normal" style={{ fontSize: "0.68rem" }}>
                  Requiere medidas
                </span>
              )}
            </button>
          </li>
        </ul>

        {vm.pestanaActiva === "planos" && geometria.hayMedidasValidas && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Planos
              {...geometria}
              radio_m={geometria.radioCalculado}
              longitud_m={geometria.longitudNumero}
              medida_hoja={vm.medida_hoja}
              tipo_fondo={vm.tipo_fondo}
              materiales_seleccionados={costeo.materiales_seleccionados}
              nombre_cliente={vm.clienteSeleccionadoObj?.nombre_cliente || ""}
            />
          </motion.div>
        )}

        {vm.pestanaActiva === "calculo" && (
          <form onSubmit={vm.manejarGuardarCalculo}>
            <BloqueDimensionamientoGeometrico {...vm} geometria={geometria} />
            <TablaCosteoMateriales
              medida_hoja={vm.medida_hoja}
              setMedidaHoja={vm.setMedidaHoja}
              cantidad_hojas={geometria.cantidad_hojas}
              materialesConSubtotal={costeo.materialesConSubtotal}
              costo_total_materiales={costeo.costo_total_materiales}
              actualizarMaterial={vm.actualizarMaterial}
              agregarMaterialLibre={vm.agregarMaterialLibre}
              eliminarMaterialLibre={vm.eliminarMaterialLibre}
            />
            <BloqueClienteYGuardado {...vm} />
            <HistorialCalculosTanques {...vm} />
          </form>
        )}
      </div>
    </div>
  );
}

export default FormularioCotizacion;
