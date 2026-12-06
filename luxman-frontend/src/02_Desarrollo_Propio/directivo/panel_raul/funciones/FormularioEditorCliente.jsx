// Formulario de alta y edición de clientes en el Directorio Comercial.
import { SECTORES_LUXMAN } from '../../ventas_proyectos/parametros/parametrosVentasProyectos';

export default function FormularioEditorCliente({
  modoEditor,
  formCliente,
  setFormCliente,
  guardando,
  guardarCliente,
  alCancelar,
}) {
  if (modoEditor === null) return null;

  return (
    <form onSubmit={guardarCliente} className="card shadow-sm border-primary-subtle mb-4">
      <div className="card-body p-3 p-md-4">
        <h6 className="fw-bold text-dark mb-3">
          {modoEditor === 'nuevo' ? 'Registrar Nuevo Cliente' : 'Editar Datos del Cliente'}
        </h6>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label fw-semibold small mb-1">Nombre / Razón social *</label>
            <input
              type="text"
              maxLength={150}
              required
              className="form-control form-control-sm"
              value={formCliente.nombre_cliente}
              onChange={(e) =>
                setFormCliente((prev) => ({ ...prev, nombre_cliente: e.target.value }))
              }
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small mb-1">Nombre del cliente</label>
            <input
              type="text"
              maxLength={200}
              className="form-control form-control-sm"
              placeholder="Por definir"
              value={formCliente.nombre_contacto}
              onChange={(e) =>
                setFormCliente((prev) => ({ ...prev, nombre_contacto: e.target.value }))
              }
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold small mb-1">Sector industrial</label>
            <select
              className="form-select form-select-sm"
              value={formCliente.sector}
              onChange={(e) => setFormCliente((prev) => ({ ...prev, sector: e.target.value }))}
            >
              {SECTORES_LUXMAN.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label fw-semibold small mb-1">RFC</label>
            <input
              type="text"
              maxLength={20}
              className="form-control form-control-sm text-uppercase"
              placeholder="Opcional"
              value={formCliente.rfc_cliente}
              onChange={(e) =>
                setFormCliente((prev) => ({
                  ...prev,
                  rfc_cliente: e.target.value.toUpperCase(),
                }))
              }
            />
          </div>

          <div className="col-md-3">
            <label className="form-label fw-semibold small mb-1">Teléfono</label>
            <input
              type="text"
              maxLength={30}
              className="form-control form-control-sm"
              placeholder="Opcional"
              value={formCliente.telefono}
              onChange={(e) => setFormCliente((prev) => ({ ...prev, telefono: e.target.value }))}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label fw-semibold small mb-1">Correo electrónico</label>
            <input
              type="email"
              maxLength={150}
              className="form-control form-control-sm"
              placeholder="Opcional"
              value={formCliente.correo}
              onChange={(e) => setFormCliente((prev) => ({ ...prev, correo: e.target.value }))}
            />
          </div>

          <div className="col-md-3 d-flex align-items-end gap-2">
            <button
              type="submit"
              disabled={guardando}
              className="btn btn-success btn-sm fw-semibold flex-grow-1"
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              type="button"
              onClick={alCancelar}
              className="btn btn-outline-secondary btn-sm"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
