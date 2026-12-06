// Formulario desplegable para registrar un nuevo proyecto o cotización comercial.
import { Calculator } from "lucide-react";
import { SECTORES_LUXMAN } from "../parametros/parametrosVentasProyectos";
import { formatearMoneda } from "./helpersVentasProyectos";

export default function FormularioNuevoProyecto({
  clientes,
  calculos,
  formProyecto,
  setFormProyecto,
  calculoSeleccionadoObj,
  guardandoNuevo,
  manejarSeleccionCliente,
  manejarSeleccionCalculo,
  manejarCrearProyecto,
  alCerrarFormulario,
}) {
  return (
    <form onSubmit={manejarCrearProyecto} className="card shadow-sm border-primary-subtle mb-4">
      <div className="card-body p-4">
        <h5 className="fw-bold text-dark mb-3">Registrar Nuevo Proyecto / Cotización</h5>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold small mb-1">Cliente</label>
            <select
              className="form-select"
              value={formProyecto.id_cliente}
              onChange={(e) => manejarSeleccionCliente(e.target.value)}
            >
              <option value="">— Seleccionar cliente del directorio —</option>
              {clientes.map((cl) => (
                <option key={cl.id_cliente} value={cl.id_cliente}>
                  {cl.nombre_cliente} ({cl.sector})
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small mb-1">
              Vincular cálculo de Calculadora Técnica{" "}
              <span className="text-secondary fw-normal">(opcional)</span>
            </label>
            <select
              className="form-select"
              value={formProyecto.id_calculo}
              onChange={(e) => manejarSeleccionCalculo(e.target.value)}
            >
              <option value="">— Sin cálculo técnico vinculado —</option>
              {calculos.map((c) => (
                <option key={c.id_calculo} value={c.id_calculo}>
                  CALC-{String(c.numero_folio || c.id_calculo).padStart(5, "0")} •{" "}
                  {Math.round(Number(c.litros_tanque || 0)).toLocaleString("es-MX")} L (
                  {c.tipo_fondo})
                  {c.costo_total_materiales > 0
                    ? ` • Costo insumos: ${formatearMoneda(c.costo_total_materiales)}`
                    : ""}
                </option>
              ))}
            </select>
            {calculoSeleccionadoObj && calculoSeleccionadoObj.costo_total_materiales > 0 && (
              <small className="text-primary d-block mt-1">
                <Calculator size={13} className="me-1" />
                Referencia interna: costo directo de materiales calculado en{" "}
                <strong>{formatearMoneda(calculoSeleccionadoObj.costo_total_materiales)}</strong>.
              </small>
            )}
          </div>

          <div className="col-md-5">
            <label className="form-label fw-semibold small mb-1">
              Nombre del proyecto <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              maxLength={200}
              required
              className="form-control"
              value={formProyecto.nombre_proyecto}
              onChange={(e) =>
                setFormProyecto((prev) => ({ ...prev, nombre_proyecto: e.target.value }))
              }
              placeholder='Ej. "Tanque 1,000 L Fondo Cónico"'
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small mb-1">Sector industrial</label>
            <select
              className="form-select"
              value={formProyecto.sector}
              onChange={(e) =>
                setFormProyecto((prev) => ({ ...prev, sector: e.target.value }))
              }
            >
              {SECTORES_LUXMAN.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label fw-semibold small mb-1">
              Monto cotizado sin IVA (MXN) <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <span className="input-group-text">$</span>
              <input
                type="number"
                min="0"
                step="any"
                required
                className="form-control"
                value={formProyecto.monto_cotizado}
                onChange={(e) =>
                  setFormProyecto((prev) => ({ ...prev, monto_cotizado: e.target.value }))
                }
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 mt-3">
          <button type="submit" disabled={guardandoNuevo} className="btn btn-success fw-semibold">
            {guardandoNuevo ? "Guardando..." : "Guardar Proyecto / Cotización"}
          </button>
          <button
            type="button"
            onClick={alCerrarFormulario}
            className="btn btn-outline-secondary"
          >
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
}
