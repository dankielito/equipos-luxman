// Tabla interactiva de cuantificación de materiales y costeo directo de fabricación.
import { Trash2 } from "lucide-react";
import {
  ESTILO_TARJETA,
  HOJAS_COMERCIALES,
} from "../../cotizacion/parametros/parametrosCotizacion";
import {
  bloquearTeclasInvalidas,
  formatearMoneda,
} from "../../cotizacion/funciones/helpersCotizacion";

export default function TablaCosteoMateriales({
  medida_hoja,
  setMedidaHoja,
  cantidad_hojas,
  materialesConSubtotal,
  costo_total_materiales,
  actualizarMaterial,
  agregarMaterialLibre,
  eliminarMaterialLibre,
}) {
  return (
    <div className="p-4 mb-4" style={ESTILO_TARJETA}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h5 className="fw-bold text-dark mb-1">
            Bloque 2 — Materiales y Costeo de Fabricación
          </h5>
          <p className="text-secondary small mb-0">
            Marca los insumos requeridos e ingresa el costo unitario vigente de tu proveedor.
          </p>
        </div>

        <div style={{ minWidth: "280px" }}>
          <label htmlFor="select-medida-hoja" className="form-label fw-semibold small text-dark mb-1">
            Formato de hoja comercial
          </label>
          <select
            id="select-medida-hoja"
            name="medida_hoja"
            className="form-select form-select-sm"
            value={medida_hoja}
            onChange={(e) => setMedidaHoja(e.target.value)}
          >
            {HOJAS_COMERCIALES.map((hoja) => (
              <option key={hoja.valor} value={hoja.valor}>
                {hoja.etiqueta}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table align-middle mb-2 small">
          <thead className="table-light">
            <tr>
              <th style={{ width: "42px" }}>Usar</th>
              <th>Material / Concepto de Fabricación</th>
              <th style={{ width: "140px" }}>Cantidad</th>
              <th style={{ width: "190px" }}>Precio Unitario (MXN)</th>
              <th className="text-end" style={{ width: "150px" }}>Subtotal</th>
              <th style={{ width: "44px" }} />
            </tr>
          </thead>
          <tbody>
            {materialesConSubtotal.map((mat) => (
              <tr
                key={mat.clave}
                className={mat.seleccionado ? "" : "opacity-50"}
                style={mat.seleccionado ? { background: "#fcfdff" } : undefined}
              >
                <td>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={mat.seleccionado}
                    onChange={(e) =>
                      actualizarMaterial(mat.clave, { seleccionado: e.target.checked })
                    }
                  />
                </td>

                <td>
                  {mat.es_personalizado ? (
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Escribe el concepto del material..."
                      value={mat.concepto}
                      onChange={(e) =>
                        actualizarMaterial(mat.clave, {
                          concepto: e.target.value,
                          seleccionado: true,
                        })
                      }
                    />
                  ) : (
                    <div>
                      <span className="fw-semibold text-dark">{mat.concepto}</span>
                      {mat.es_lamina && (
                        <span className="badge text-bg-info-subtle text-primary border ms-2">
                          Vinculado a {medida_hoja}
                        </span>
                      )}
                    </div>
                  )}
                </td>

                <td>
                  {mat.es_lamina ? (
                    <div className="input-group input-group-sm">
                      <input
                        type="text"
                        className="form-control bg-light fw-bold text-primary"
                        value={cantidad_hojas}
                        readOnly
                        title="Calculado automáticamente según el área del cuerpo y la hoja comercial"
                      />
                      <span className="input-group-text">hojas</span>
                    </div>
                  ) : (
                    <div className="input-group input-group-sm">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        disabled={!mat.seleccionado}
                        className="form-control"
                        value={mat.cantidad}
                        onKeyDown={bloquearTeclasInvalidas}
                        onChange={(e) =>
                          actualizarMaterial(mat.clave, { cantidad: e.target.value })
                        }
                      />
                      <span className="input-group-text">{mat.unidad}</span>
                    </div>
                  )}
                </td>

                <td>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text">$</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      disabled={!mat.seleccionado}
                      className="form-control"
                      placeholder="0.00"
                      value={mat.precio_unitario}
                      onKeyDown={bloquearTeclasInvalidas}
                      onChange={(e) =>
                        actualizarMaterial(mat.clave, { precio_unitario: e.target.value })
                      }
                    />
                  </div>
                </td>

                <td className="text-end fw-bold text-dark">
                  {mat.seleccionado ? formatearMoneda(mat.subtotal) : "—"}
                </td>

                <td className="text-end">
                  {mat.es_personalizado && (
                    <button
                      type="button"
                      onClick={() => eliminarMaterialLibre(mat.clave)}
                      className="btn btn-link btn-sm text-danger p-1"
                      title="Quitar material"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-2 border-top">
        <button
          type="button"
          onClick={agregarMaterialLibre}
          className="btn btn-outline-primary btn-sm fw-semibold d-inline-flex align-items-center gap-1"
        >
          <span>+ Agregar otro material</span>
        </button>

        <div className="d-flex align-items-center gap-3 bg-light border rounded-3 px-3 py-2">
          <span className="fw-semibold text-secondary small text-uppercase">
            Costo total de materiales:
          </span>
          <span className="fs-5 fw-bold text-primary">
            {formatearMoneda(costo_total_materiales)}
          </span>
        </div>
      </div>
    </div>
  );
}
