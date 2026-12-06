// Bloque 3 de la Calculadora: Vinculación de cliente, notas técnicas y guardado en PostgreSQL.
import {
  AlertTriangle,
  CheckCircle2,
  FileDown,
  RotateCcw,
  Loader2,
  Layers,
  FileCheck2,
  Trash2,
  User,
} from "lucide-react";
import { ESTILO_TARJETA } from "../parametros/parametrosCotizacion";

export default function BloqueClienteYGuardado({
  clientes,
  id_cliente,
  setIdCliente,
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
  mensajeError,
  ultimoGuardado,
  idDescargandoPdf,
  descargarPdfMedidas,
  setPestanaActiva,
  guardando,
  limpiarTodo,
}) {
  return (
    <div className="p-4 mb-4" style={ESTILO_TARJETA}>
      <h5 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
        <span>Bloque 3 — Información Adicional para Guardar</span>
        <span className="badge text-bg-light border text-secondary fw-normal small">
          Opcional
        </span>
      </h5>
      <p className="text-secondary small mb-3">
        Vincula este cálculo a un cliente registrado en PostgreSQL o agrega notas técnicas antes de guardar.
      </p>

      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label htmlFor="select-id-cliente" className="form-label fw-semibold small text-dark mb-0">
              Cliente
            </label>
            <button
              type="button"
              onClick={() => {
                setMostrandoNuevoCliente((v) => !v);
                setErrorCliente("");
              }}
              className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
            >
              <User size={14} />
              <span>{mostrandoNuevoCliente ? "Cancelar" : "+ Nuevo cliente"}</span>
            </button>
          </div>

          <div className="d-flex gap-2">
            <select
              id="select-id-cliente"
              name="id_cliente"
              className="form-select"
              value={id_cliente}
              onFocus={cargarClientes}
              onChange={(e) => {
                setIdCliente(e.target.value);
                setErrorCliente("");
              }}
            >
              <option value="">— Sin cliente específico (uso interno) —</option>
              {clientes.map((cl) => (
                <option key={cl.id_cliente} value={cl.id_cliente}>
                  {cl.nombre_cliente}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!id_cliente || eliminandoCliente}
              onClick={manejarEliminarCliente}
              className="btn btn-outline-danger text-nowrap d-inline-flex align-items-center gap-1"
              title="Eliminar el cliente seleccionado del catálogo"
            >
              <Trash2 size={15} />
              <span>{eliminandoCliente ? "Eliminando..." : "Eliminar cliente"}</span>
            </button>
          </div>
          {!mostrandoNuevoCliente && errorCliente && (
            <div className="text-danger small mt-1">{errorCliente}</div>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="input-notas" className="form-label fw-semibold small text-dark mb-1">
            Notas adicionales
          </label>
          <input
            id="input-notas"
            name="notas"
            type="text"
            className="form-control"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Ej. Calibre 12, acabado sanitario espejo, entrega en planta..."
          />
        </div>
      </div>

      {mostrandoNuevoCliente && (
        <div className="bg-light border rounded-3 p-3 mb-3">
          <label
            htmlFor="input-nuevo-nombre-cliente"
            className="form-label fw-bold text-dark small mb-2"
          >
            Registrar nuevo cliente en catálogo — Nombre del cliente
          </label>
          <div className="d-flex gap-2">
            <input
              id="input-nuevo-nombre-cliente"
              name="nombre_cliente"
              type="text"
              maxLength={150}
              className="form-control form-control-sm"
              placeholder="Nombre del cliente *"
              value={nuevoCliente.nombre_cliente}
              onChange={(e) => setNuevoCliente({ nombre_cliente: e.target.value })}
            />
            <button
              type="button"
              disabled={guardandoCliente}
              onClick={manejarGuardarNuevoCliente}
              className="btn btn-success btn-sm px-3 text-nowrap"
            >
              {guardandoCliente ? "Guardando..." : "Guardar"}
            </button>
          </div>
          {errorCliente && <div className="text-danger small mt-2">{errorCliente}</div>}
        </div>
      )}

      {mensajeError && (
        <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span className="small">{mensajeError}</span>
        </div>
      )}

      {ultimoGuardado && (
        <div className="alert alert-success d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 mb-3">
          <div className="d-flex align-items-center gap-2 small">
            <CheckCircle2 size={18} className="flex-shrink-0" />
            <span>
              Guardado en PostgreSQL como{" "}
              <strong>
                CALC-{String(ultimoGuardado.numero_folio || ultimoGuardado.id_calculo).padStart(5, "0")}
              </strong>
              {ultimoGuardado.nombre_cliente ? ` • ${ultimoGuardado.nombre_cliente}` : ""}.
            </span>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              onClick={() => setPestanaActiva("planos")}
              className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
            >
              <Layers size={14} />
              <span>Ver Planos</span>
            </button>
            <button
              type="button"
              onClick={() => descargarPdfMedidas(ultimoGuardado.id_calculo)}
              disabled={idDescargandoPdf === ultimoGuardado.id_calculo}
              className="btn btn-sm btn-success d-inline-flex align-items-center gap-1"
            >
              <FileDown size={15} />
              <span>Descargar PDF de Medidas</span>
            </button>
          </div>
        </div>
      )}

      <div className="d-flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={guardando}
          className="btn btn-primary px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2"
        >
          {guardando ? (
            <>
              <Loader2 size={18} className="mb-spinner" />
              <span>Guardando en PostgreSQL...</span>
            </>
          ) : (
            <>
              <FileCheck2 size={18} />
              <span>Guardar medidas y materiales</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={limpiarTodo}
          className="btn btn-outline-secondary px-3 py-2 d-inline-flex align-items-center gap-2"
        >
          <RotateCcw size={16} />
          <span>Reiniciar formulario</span>
        </button>
      </div>
    </div>
  );
}
