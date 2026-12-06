// Submódulo 3: Bitácora de Auditoría en tiempo real (solo lectura).
import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { URL_BASE, obtenerTokenSistemaAdmin } from '../../../01_Infraestructura_Integrada/api/api';
import { FILTROS_BITACORA } from '../parametros/parametrosAdmin';
import { formatearFechaHora, etiquetaAccionBitacora } from './helpersAdmin';

export default function ModuloBitacoraAuditoria({ alSesionExpirada }) {
  const [registros, setRegistros] = useState([]);
  const [filtroAccion, setFiltroAccion] = useState('TODAS');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarBitacora = useCallback(
    async (accionSeleccionada) => {
      setCargando(true);
      try {
        const parametro =
          accionSeleccionada && accionSeleccionada !== 'TODAS'
            ? `?accion=${encodeURIComponent(accionSeleccionada)}`
            : '';
        const respuesta = await fetch(`${URL_BASE}/api/admin/bitacora${parametro}`, {
          headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
        });
        if (respuesta.status === 401) {
          alSesionExpirada();
          return;
        }
        if (!respuesta.ok) {
          throw new Error('No se pudo consultar la bitácora de auditoría.');
        }
        const datos = await respuesta.json();
        setRegistros(Array.isArray(datos) ? datos : []);
        setError('');
      } catch (err) {
        setError(err.message || 'Error al cargar los registros de auditoría.');
      } finally {
        setCargando(false);
      }
    },
    [alSesionExpirada]
  );

  useEffect(() => {
    cargarBitacora(filtroAccion);
  }, [cargarBitacora, filtroAccion]);

  return (
    <div className="p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h3 className="fw-bold mb-1">Bitácora de Auditoría</h3>
          <p className="text-secondary small mb-0">
            Registro histórico de solo lectura ordenado del evento más reciente al más antiguo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => cargarBitacora(filtroAccion)}
          disabled={cargando}
          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
        >
          <RefreshCw size={14} />
          <span>Actualizar</span>
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {FILTROS_BITACORA.map((f) => (
          <button
            key={f.clave}
            type="button"
            onClick={() => setFiltroAccion(f.clave)}
            className={`btn btn-sm fw-semibold ${
              filtroAccion === f.clave ? 'btn-dark' : 'btn-outline-secondary bg-white'
            }`}
          >
            {f.etiqueta}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: '190px' }}>Fecha y Hora</th>
                <th style={{ width: '140px' }}>Rol</th>
                <th style={{ width: '190px' }}>Acción</th>
                <th>Detalle del Evento</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={4} className="text-center text-secondary py-4">
                    Consultando eventos de auditoría en PostgreSQL...
                  </td>
                </tr>
              ) : registros.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-secondary py-4">
                    No existen registros para el filtro seleccionado.
                  </td>
                </tr>
              ) : (
                registros.map((reg) => {
                  const metaAccion = etiquetaAccionBitacora(reg.accion);
                  const esAdmin = (reg.rol || '').toLowerCase().includes('admin');
                  return (
                    <tr key={reg.id}>
                      <td className="small text-nowrap text-secondary">
                        {formatearFechaHora(reg.fecha_hora)}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            esAdmin ? 'text-bg-dark' : 'text-bg-secondary'
                          }`}
                        >
                          {reg.rol}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${metaAccion.clase}`}>{metaAccion.texto}</span>
                      </td>
                      <td className="small text-dark">{reg.detalle}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
