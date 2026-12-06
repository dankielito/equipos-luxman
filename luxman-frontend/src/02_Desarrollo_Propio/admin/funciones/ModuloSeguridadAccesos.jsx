// Submódulo 2: Seguridad y Accesos (administración del PIN de 5 dígitos del Panel Directivo).
import { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { URL_BASE, obtenerTokenSistemaAdmin } from '../../../01_Infraestructura_Integrada/api/api';
import {
  LONGITUD_PIN_DIRECTOR,
  REGEX_PIN_DIRECTOR,
} from '../parametros/parametrosAdmin';
import { formatearFechaHora } from './helpersAdmin';

export default function ModuloSeguridadAccesos({ alSesionExpirada }) {
  const [nuevoPin, setNuevoPin] = useState('');
  const [confirmarPin, setConfirmarPin] = useState('');
  const [fechaUltimaActualizacion, setFechaUltimaActualizacion] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  const cargarEstadoSeguridad = useCallback(async () => {
    try {
      const respuesta = await fetch(`${URL_BASE}/api/admin/seguridad`, {
        headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
      });
      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (respuesta.ok) {
        const datos = await respuesta.json();
        setFechaUltimaActualizacion(datos.fecha_actualizacion_pin || null);
      }
    } catch {
      // silencioso en carga inicial de metadatos
    }
  }, [alSesionExpirada]);

  useEffect(() => {
    cargarEstadoSeguridad();
  }, [cargarEstadoSeguridad]);

  const manejarPin = (setter) => (evento) => {
    const soloDigitos = evento.target.value.replace(/\D/g, '').slice(0, LONGITUD_PIN_DIRECTOR);
    setter(soloDigitos);
    setError('');
    setAviso('');
  };

  const guardarNuevoPin = async (evento) => {
    evento.preventDefault();
    setError('');
    setAviso('');

    if (!REGEX_PIN_DIRECTOR.test(nuevoPin)) {
      setError('El nuevo PIN debe contener exactamente 5 dígitos numéricos.');
      return;
    }

    if (nuevoPin !== confirmarPin) {
      setError('La confirmación no coincide con el nuevo PIN ingresado.');
      return;
    }

    setGuardando(true);
    try {
      const respuesta = await fetch(`${URL_BASE}/api/admin/pin_director`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Token': obtenerTokenSistemaAdmin(),
        },
        body: JSON.stringify({
          nuevo_pin: nuevoPin,
          confirmar_pin: confirmarPin,
        }),
      });

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo actualizar el PIN.');
      }

      const resultado = await respuesta.json();
      setFechaUltimaActualizacion(resultado.fecha_actualizacion_pin || new Date().toISOString());
      setNuevoPin('');
      setConfirmarPin('');
      setAviso(
        'El PIN de 5 dígitos del Ing. Raúl Romero se actualizó correctamente en PostgreSQL.'
      );
    } catch (err) {
      setError(err.message || 'Error al guardar el nuevo PIN.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="p-3 p-md-4">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Seguridad y Accesos</h3>
        <p className="text-secondary small mb-0">
          Administración del PIN de acceso del Panel Directivo (<code>/directivo</code>) almacenado
          en PostgreSQL.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-1">PIN del Director — Ing. Raúl Romero</h5>
                  <span className="text-secondary small">
                    Última actualización registrada:{' '}
                    <strong>{formatearFechaHora(fechaUltimaActualizacion)}</strong>
                  </span>
                </div>
                <span className="badge text-bg-dark">5 dígitos numéricos</span>
              </div>

              {aviso && (
                <div className="alert alert-success py-2 small d-flex align-items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>{aviso}</span>
                </div>
              )}

              {error && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
                  <AlertTriangle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={guardarNuevoPin} className="mt-3">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">
                      Nuevo PIN (5 dígitos) *
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="new-password"
                      maxLength={LONGITUD_PIN_DIRECTOR}
                      value={nuevoPin}
                      onChange={manejarPin(setNuevoPin)}
                      placeholder="•••••"
                      className="form-control form-control-lg text-center fw-bold"
                      style={{ letterSpacing: '0.45rem' }}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-dark">
                      Confirmar nuevo PIN *
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="new-password"
                      maxLength={LONGITUD_PIN_DIRECTOR}
                      value={confirmarPin}
                      onChange={manejarPin(setConfirmarPin)}
                      placeholder="•••••"
                      className="form-control form-control-lg text-center fw-bold"
                      style={{ letterSpacing: '0.45rem' }}
                      required
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end mt-4">
                  <button
                    type="submit"
                    disabled={
                      guardando ||
                      nuevoPin.length !== LONGITUD_PIN_DIRECTOR ||
                      confirmarPin.length !== LONGITUD_PIN_DIRECTOR
                    }
                    className="btn btn-primary fw-semibold px-4"
                  >
                    {guardando ? 'Actualizando PIN...' : 'Actualizar PIN del Director'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
