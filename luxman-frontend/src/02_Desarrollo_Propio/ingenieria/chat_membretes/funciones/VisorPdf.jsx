// Visor interactivo de documentos PDF con controles de zoom, apertura y descarga.
import { useState } from 'react';
import { FileText, ZoomIn, ZoomOut, Download, Eye } from 'lucide-react';
import {
  ZOOM_MINIMO,
  ZOOM_MAXIMO,
  PASO_ZOOM,
  ALTO_VISOR,
} from '../parametros/parametrosMembretes';

export default function VisorPdf({ url, nombre }) {
  const [nivelZoom, setNivelZoom] = useState(1);

  const descargarArchivo = () => {
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
    enlace.download = nombre || 'cotizacion.pdf';
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
  };

  return (
    <div className="mb-visor">
      <div className="mb-visor-barra">
        <div className="mb-visor-info">
          <span className="mb-visor-icono-doc">
            <FileText size={16} strokeWidth={2} />
          </span>
          <span className="mb-visor-nombre" title={nombre}>
            {nombre}
          </span>
          <span className="mb-visor-badge">PDF Editable</span>
        </div>

        <div className="mb-visor-controles">
          <div className="mb-zoom-grupo" role="group" aria-label="Controles de zoom">
            <button
              id="btn-zoom-out"
              type="button"
              className="mb-icono"
              onClick={() =>
                setNivelZoom((actual) => Math.max(ZOOM_MINIMO, +(actual - PASO_ZOOM).toFixed(2)))
              }
              disabled={nivelZoom <= ZOOM_MINIMO}
              aria-label="Alejar"
              title="Reducir zoom"
            >
              <ZoomOut size={16} strokeWidth={2} />
            </button>
            <span className="mb-zoom-valor">{Math.round(nivelZoom * 100)}%</span>
            <button
              id="btn-zoom-in"
              type="button"
              className="mb-icono"
              onClick={() =>
                setNivelZoom((actual) => Math.min(ZOOM_MAXIMO, +(actual + PASO_ZOOM).toFixed(2)))
              }
              disabled={nivelZoom >= ZOOM_MAXIMO}
              aria-label="Acercar"
              title="Aumentar zoom"
            >
              <ZoomIn size={16} strokeWidth={2} />
            </button>
          </div>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-btn-accion-historial text-decoration-none"
            title="Abrir PDF en una pestaña nueva"
          >
            <Eye size={16} strokeWidth={2} />
            <span>Abrir PDF</span>
          </a>

          <button
            id="btn-descargar"
            type="button"
            className="mb-descargar"
            onClick={descargarArchivo}
          >
            <Download size={16} strokeWidth={2} />
            <span>Descargar PDF</span>
          </button>
        </div>
      </div>

      <div className="mb-visor-lienzo">
        <iframe
          title={nombre}
          src={`${url}#navpanes=0&view=FitH`}
          style={{ width: `${nivelZoom * 100}%`, height: `${ALTO_VISOR * nivelZoom}px` }}
        />
      </div>
    </div>
  );
}
