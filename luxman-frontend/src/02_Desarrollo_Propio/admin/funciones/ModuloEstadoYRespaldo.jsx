// Submódulo 4: Diagnóstico de salud de infraestructura (PostgreSQL, MongoDB, SMTP) y respaldo JSON.
import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Download } from 'lucide-react';
import { URL_BASE, obtenerTokenSistemaAdmin } from '../../../01_Infraestructura_Integrada/api/api';
import { formatearFechaHora } from './helpersAdmin';

function TarjetaSaludServicio({ datos }) {
  const operativo = Boolean(datos?.operativo);
  const claseEstado = operativo ? 'operativo' : 'error';

  return (
    <div className={`lx-health-card ${claseEstado} p-4 shadow-sm`}>
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h6 className="fw-bold mb-0 text-dark">{datos?.servicio || 'Servicio'}</h6>
        </div>

        <span
          className={`badge d-inline-flex align-items-center gap-2 px-2 py-1 ${
            operativo ? 'text-bg-success' : 'text-bg-danger'
          }`}
        >
          <span
            className={`lx-semaphore-dot ${claseEstado}`}
            style={{ boxShadow: 'none', backgroundColor: '#fff', width: '8px', height: '8px' }}
          />
          <span>{operativo ? 'Operativo' : 'Error'}</span>
        </span>
      </div>

      <div className="d-flex align-items-center gap-2 mb-2">
        <span className={`lx-semaphore-dot ${claseEstado}`} />
        <span className="small fw-semibold text-dark">
          {operativo ? 'Conexión activa' : 'Requiere atención'}
          {typeof datos?.latencia_ms === 'number' ? ` · ${datos.latencia_ms} ms` : ''}
        </span>
      </div>

      <p className="text-secondary small mb-0">{datos?.detalle || 'Sin información disponible.'}</p>
    </div>
  );
}

export default function ModuloEstadoYRespaldo({ alSesionExpirada }) {
  const [salud, setSalud] = useState(null);
  const [verificando, setVerificando] = useState(true);
  const [descargando, setDescargando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  const consultarSalud = useCallback(async () => {
    setVerificando(true);
    setError('');
    try {
      const respuesta = await fetch(`${URL_BASE}/api/admin/salud`, {
        headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
      });
      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo verificar el estado del sistema.');
      }
      const datos = await respuesta.json();
      setSalud(datos);
    } catch (err) {
      setError(err.message || 'Error al ejecutar el diagnóstico del sistema.');
    } finally {
      setVerificando(false);
    }
  }, [alSesionExpirada]);

  useEffect(() => {
    consultarSalud();
  }, [consultarSalud]);

  const descargarRespaldoJson = async () => {
    setDescargando(true);
    setError('');
    setAviso('');

    try {
      const respuesta = await fetch(`${URL_BASE}/api/admin/respaldo`, {
        headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
      });

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo generar el archivo de respaldo.');
      }

      const disposicion = respuesta.headers.get('Content-Disposition') || '';
      const coincidenciaNombre = disposicion.match(/filename="?([^";]+)"?/i);
      const fechaHoy = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const nombreDescarga = coincidenciaNombre?.[1] || `luxman_respaldo_${fechaHoy}.json`;

      const blob = await respuesta.blob();
      const urlObjeto = window.URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = urlObjeto;
      enlace.download = nombreDescarga;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.URL.revokeObjectURL(urlObjeto);

      setAviso('Respaldo JSON generado y descargado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al descargar el respaldo.');
    } finally {
      setDescargando(false);
    }
  };

  return (
    <div className="p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Estado del Sistema y Respaldo</h3>
          <p className="text-secondary small mb-0">
            Diagnóstico en vivo de infraestructura (PostgreSQL, MongoDB y SMTP) y exportación de
            respaldo comercial.
            {salud?.fecha_verificacion
              ? ` · Última verificación: ${formatearFechaHora(salud.fecha_verificacion)}`
              : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={consultarSalud}
          disabled={verificando}
          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
        >
          <RefreshCw size={14} />
          <span>{verificando ? 'Verificando...' : 'Verificar en vivo'}</span>
        </button>
      </div>

      {aviso && (
        <div className="alert alert-success py-2 small d-flex justify-content-between align-items-center">
          <span className="d-inline-flex align-items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{aviso}</span>
          </span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAviso('')} />
        </div>
      )}

      {error && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {verificando && !salud ? (
        <div className="card border-0 shadow-sm p-4 text-center text-secondary mb-4">
          Ejecutando pruebas de conexión en vivo contra PostgreSQL, MongoDB y SMTP...
        </div>
      ) : (
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <TarjetaSaludServicio datos={salud?.postgresql} />
          </div>
          <div className="col-md-4">
            <TarjetaSaludServicio datos={salud?.mongodb} />
          </div>
          <div className="col-md-4">
            <TarjetaSaludServicio datos={salud?.smtp} />
          </div>
        </div>
      )}

      <div className="d-flex justify-content-end">
        <button
          type="button"
          disabled={descargando}
          onClick={descargarRespaldoJson}
          className="btn btn-primary fw-semibold px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2"
        >
          <Download size={18} />
          <span>{descargando ? 'Generando archivo...' : 'Descargar Respaldo (JSON)'}</span>
        </button>
      </div>
    </div>
  );
}
