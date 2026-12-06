// Subvista 2 de Membretes: Historial de cotizaciones PDF almacenadas en MongoDB.
import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Calendar,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Trash2,
} from 'lucide-react';
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';
import {
  obtenerUrlPdf,
  extraerMensajeError,
  formatearFechaHora,
} from './helpersMembretes';
import VisorPdf from './VisorPdf';

export default function VistaHistorial() {
  const [documentos, setDocumentos] = useState(null);
  const [mensajeError, setMensajeError] = useState('');
  const [documentoAbierto, setDocumentoAbierto] = useState(null);
  const [idCargando, setIdCargando] = useState(null);

  const cargarHistorial = useCallback(() => {
    fetch(`${URL_BASE}/api/memebretes`)
      .then(async (respuesta) => {
        if (!respuesta.ok) throw new Error(await extraerMensajeError(respuesta));
        return respuesta.json();
      })
      .then((datos) => setDocumentos(datos))
      .catch((error) => setMensajeError(error.message));
  }, []);

  useEffect(() => {
    cargarHistorial();
  }, [cargarHistorial]);

  const abrirDocumento = async (registro) => {
    setIdCargando(registro.id_documento);
    try {
      const urlPdf = await obtenerUrlPdf(registro.id_documento);
      const fechaCorta = new Date(registro.fecha_creacion)
        .toISOString()
        .slice(0, 10)
        .replaceAll('-', '');
      const clienteLimpio =
        registro.nombre_cliente
          .replace(/[^\p{L}\p{N} ]/gu, '')
          .trim()
          .replaceAll(' ', '_') || 'Cliente';
      setDocumentoAbierto({
        id_documento: registro.id_documento,
        url: urlPdf,
        nombre: `Cotizacion_${clienteLimpio}_${fechaCorta}.pdf`,
      });
    } catch (error) {
      setMensajeError(error.message);
    } finally {
      setIdCargando(null);
    }
  };

  const moverAPapelera = async (id_documento) => {
    if (!window.confirm('¿Deseas mover esta cotización a la papelera?')) return;
    try {
      const res = await fetch(`${URL_BASE}/api/memebretes/${id_documento}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(await extraerMensajeError(res));
      if (documentoAbierto?.id_documento === id_documento) setDocumentoAbierto(null);
      cargarHistorial();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="mb-historial" id="historial-lista">
      <div className="mb-historial-encabezado">
        <div>
          <h2>Historial de Cotizaciones PDF</h2>
          <p className="mb-historial-subtitulo">
            Consulta, visualiza y descarga los documentos oficiales con membrete almacenados en el sistema.
          </p>
        </div>
        {documentos && (
          <span className="mb-historial-contador">
            <FileText size={15} strokeWidth={2} />
            {documentos.length} {documentos.length === 1 ? 'documento' : 'documentos'}
          </span>
        )}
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
          <p className="mb-aviso">Cargando historial de cotizaciones…</p>
        </div>
      )}

      {documentos && documentos.length === 0 && (
        <div className="mb-estado-vacio">
          <div className="mb-estado-vacio-icono">
            <FileText size={28} strokeWidth={1.75} />
          </div>
          <h3>Sin cotizaciones registradas</h3>
          <p className="mb-aviso">Aún no has generado ningún PDF desde el asistente de cotizaciones.</p>
        </div>
      )}

      <div className="mb-lista-items">
        {documentos?.map((registro) => {
          const estaAbierto = documentoAbierto?.id_documento === registro.id_documento;
          const estaCargando = idCargando === registro.id_documento;
          return (
            <div key={registro.id_documento} className={`mb-item ${estaAbierto ? 'activo' : ''}`}>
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
                    className={`mb-btn-accion-historial ${estaAbierto ? 'abierto' : ''}`}
                    onClick={() => (estaAbierto ? setDocumentoAbierto(null) : abrirDocumento(registro))}
                    disabled={estaCargando}
                  >
                    {estaCargando ? (
                      <>
                        <Loader2 size={16} strokeWidth={2} className="mb-spinner" />
                        <span>Cargando…</span>
                      </>
                    ) : estaAbierto ? (
                      <>
                        <EyeOff size={16} strokeWidth={2} />
                        <span>Ocultar PDF</span>
                      </>
                    ) : (
                      <>
                        <Eye size={16} strokeWidth={2} />
                        <span>Ver PDF</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="mb-btn-accion-historial mb-btn-papelera"
                    onClick={() => moverAPapelera(registro.id_documento)}
                    title="Mover a la papelera"
                  >
                    <Trash2 size={16} strokeWidth={2} />
                  </button>
                </div>
              </div>
              {estaAbierto && <VisorPdf url={documentoAbierto.url} nombre={documentoAbierto.nombre} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
