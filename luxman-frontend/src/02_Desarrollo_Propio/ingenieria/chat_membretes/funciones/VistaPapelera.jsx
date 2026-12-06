// Subvista 3 de Membretes: Papelera de reciclaje y borrado definitivo de documentos PDF.
import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  User,
  AlertCircle,
  Loader2,
  Trash2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';
import { extraerMensajeError, formatearFechaHora } from './helpersMembretes';

export default function VistaPapelera() {
  const [documentos, setDocumentos] = useState(null);
  const [mensajeError, setMensajeError] = useState('');

  const cargarPapelera = useCallback(() => {
    fetch(`${URL_BASE}/api/memebretes/papelera`)
      .then(async (respuesta) => {
        if (!respuesta.ok) throw new Error(await extraerMensajeError(respuesta));
        return respuesta.json();
      })
      .then((datos) => setDocumentos(datos))
      .catch((error) => setMensajeError(error.message));
  }, []);

  useEffect(() => {
    cargarPapelera();
  }, [cargarPapelera]);

  const restaurarDocumento = async (id_documento) => {
    try {
      const res = await fetch(`${URL_BASE}/api/memebretes/${id_documento}/restaurar`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error(await extraerMensajeError(res));
      cargarPapelera();
    } catch (err) {
      alert(err.message);
    }
  };

  const eliminarPermanente = async (id_documento) => {
    if (!window.confirm('¿Esta acción eliminará el PDF definitivamente. ¿Continuar?')) return;
    try {
      const res = await fetch(`${URL_BASE}/api/memebretes/${id_documento}/permanente`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error(await extraerMensajeError(res));
      cargarPapelera();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="mb-historial">
      <div className="mb-historial-encabezado">
        <div>
          <h2>Papelera de Reciclaje</h2>
          <p className="mb-historial-subtitulo">
            Recupera cotizaciones eliminadas o deséchalas de forma permanente.
          </p>
        </div>
      </div>

      {mensajeError && (
        <div className="mb-aviso mb-error-texto">
          <AlertCircle size={18} strokeWidth={2} />
          <span>{mensajeError}</span>
        </div>
      )}

      {!documentos && !mensajeError && (
        <div className="mb-estado-vacio">
          <Loader2 size={24} strokeWidth={2} className="mb-spinner" />
          <p className="mb-aviso">Cargando elementos eliminados…</p>
        </div>
      )}

      {documentos && documentos.length === 0 && (
        <div className="mb-estado-vacio">
          <Trash2 size={28} strokeWidth={1.75} />
          <h3>Papelera vacía</h3>
          <p className="mb-aviso">No hay documentos eliminados recientemente.</p>
        </div>
      )}

      <div className="mb-lista-items">
        {documentos?.map((registro) => (
          <div key={registro.id_documento} className="mb-item">
            <div className="mb-item-cabecera">
              <div className="mb-item-meta">
                <div className="mb-item-avatar">
                  <User size={18} strokeWidth={2} />
                </div>
                <div className="mb-item-textos">
                  <strong>
                    {registro.numero_folio > 0
                      ? `MEM-${String(registro.numero_folio).padStart(5, '0')} · `
                      : ''}
                    {registro.nombre_cliente}
                  </strong>
                  <span className="mb-item-fecha">
                    <Calendar size={13} strokeWidth={2} />
                    {formatearFechaHora(registro.fecha_creacion)}
                  </span>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="mb-btn-accion-historial"
                  onClick={() => restaurarDocumento(registro.id_documento)}
                >
                  <RotateCcw size={16} strokeWidth={2} />
                  <span>Restaurar</span>
                </button>

                <button
                  type="button"
                  className="mb-btn-accion-historial mb-btn-papelera"
                  onClick={() => eliminarPermanente(registro.id_documento)}
                >
                  <AlertTriangle size={16} strokeWidth={2} />
                  <span>Eliminar</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
