// Submódulo 1: Gestión del Catálogo Visual por Sector Industrial.
import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { URL_BASE, obtenerTokenSistemaAdmin } from '../../../01_Infraestructura_Integrada/api/api';
import {
  SECTORES_OFICIALES,
  CATEGORIA_DEFECTO_POR_SECTOR,
  TIPOS_IMAGEN_ACEPTADOS,
} from '../parametros/parametrosAdmin';
import {
  ListaSectoresCatalogo,
  ModalesCatalogoSectores,
} from './SeccionSectorCatalogo';

export default function ModuloCatalogoSectores({ alSesionExpirada }) {
  const [imagenes, setImagenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState(null);
  const [subiendoSector, setSubiendoSector] = useState('');
  const [sectorFiltro, setSectorFiltro] = useState('Todos');
  const [categoriaPorSector, setCategoriaPorSector] = useState(CATEGORIA_DEFECTO_POR_SECTOR);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  const [imagenAEliminar, setImagenAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [imagenAmpliada, setImagenAmpliada] = useState(null);

  const inputSubidaRef = useRef(null);
  const inputReemplazoRef = useRef(null);
  const sectorPendienteSubidaRef = useRef('');
  const idPendienteReemplazoRef = useRef(null);

  const cargarCatalogo = useCallback(async () => {
    setCargando(true);
    try {
      const respuesta = await fetch(`${URL_BASE}/api/admin/catalogo`, {
        headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
      });
      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo cargar el catálogo.');
      }
      const datos = await respuesta.json();
      setImagenes(Array.isArray(datos) ? datos : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Error al consultar el catálogo de imágenes.');
    } finally {
      setCargando(false);
    }
  }, [alSesionExpirada]);

  useEffect(() => {
    cargarCatalogo();
  }, [cargarCatalogo]);

  const iniciarSubidaSector = (sector) => {
    setAviso('');
    setError('');
    sectorPendienteSubidaRef.current = sector;
    if (inputSubidaRef.current) {
      inputSubidaRef.current.value = '';
      inputSubidaRef.current.click();
    }
  };

  const manejarArchivoNuevo = async (evento) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';
    const sectorDestino = sectorPendienteSubidaRef.current;
    if (!archivo || !sectorDestino) return;

    setSubiendoSector(sectorDestino);
    setError('');
    setAviso('');

    try {
      const formData = new FormData();
      formData.append('sector', sectorDestino);
      formData.append(
        'categoria_equipo',
        categoriaPorSector[sectorDestino] || CATEGORIA_DEFECTO_POR_SECTOR[sectorDestino]
      );
      formData.append('imagen', archivo);

      const respuesta = await fetch(`${URL_BASE}/api/admin/catalogo`, {
        method: 'POST',
        headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
        body: formData,
      });

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo subir la nueva imagen.');
      }

      const nueva = await respuesta.json();
      setImagenes((prev) => [...prev, nueva]);
      setAviso(`Nueva fotografía publicada correctamente en el sector ${sectorDestino}.`);
    } catch (err) {
      setError(err.message || 'Error al subir la fotografía.');
    } finally {
      setSubiendoSector('');
    }
  };

  const iniciarReemplazo = (idImagen) => {
    setAviso('');
    setError('');
    idPendienteReemplazoRef.current = idImagen;
    if (inputReemplazoRef.current) {
      inputReemplazoRef.current.value = '';
      inputReemplazoRef.current.click();
    }
  };

  const manejarArchivoReemplazo = async (evento) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';
    const idObjetivo = idPendienteReemplazoRef.current;
    if (!archivo || !idObjetivo) return;

    setProcesandoId(idObjetivo);
    setError('');
    setAviso('');

    try {
      const formData = new FormData();
      formData.append('imagen', archivo);

      const respuesta = await fetch(`${URL_BASE}/api/admin/catalogo/${idObjetivo}`, {
        method: 'PUT',
        headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
        body: formData,
      });

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo reemplazar la imagen.');
      }

      const actualizada = await respuesta.json();
      setImagenes((prev) =>
        prev.map((img) => (img.id_imagen === idObjetivo ? actualizada : img))
      );
      setAviso(`Fotografía actualizada correctamente en el sector ${actualizada.sector}.`);
    } catch (err) {
      setError(err.message || 'Error al reemplazar la fotografía.');
    } finally {
      setProcesandoId(null);
    }
  };

  const confirmarEliminacion = async () => {
    if (!imagenAEliminar) return;
    setEliminando(true);
    setError('');
    setAviso('');

    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/admin/catalogo/${imagenAEliminar.id_imagen}`,
        {
          method: 'DELETE',
          headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
        }
      );

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }
      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo eliminar la imagen.');
      }

      const sectorEliminado = imagenAEliminar.sector;
      const idEliminado = imagenAEliminar.id_imagen;
      setImagenes((prev) => prev.filter((img) => img.id_imagen !== idEliminado));
      setImagenAEliminar(null);
      setAviso(`Fotografía eliminada del sector ${sectorEliminado}.`);
    } catch (err) {
      setError(err.message || 'Error al eliminar la fotografía.');
    } finally {
      setEliminando(false);
    }
  };

  const sectoresMostrados =
    sectorFiltro === 'Todos'
      ? SECTORES_OFICIALES
      : SECTORES_OFICIALES.filter((s) => s === sectorFiltro);

  return (
    <div className="p-3 p-md-4">
      <input
        ref={inputSubidaRef}
        type="file"
        accept={TIPOS_IMAGEN_ACEPTADOS}
        className="d-none"
        onChange={manejarArchivoNuevo}
      />
      <input
        ref={inputReemplazoRef}
        type="file"
        accept={TIPOS_IMAGEN_ACEPTADOS}
        className="d-none"
        onChange={manejarArchivoReemplazo}
      />

      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h3 className="fw-bold mb-1">Catálogo Visual por Sector</h3>
          <p className="text-secondary small mb-0">
            Gestión en vivo de las fotografías del Catálogo de Equipos Fabricados en la Landing Page.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarCatalogo}
          disabled={cargando}
          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
        >
          <RefreshCw size={14} />
          <span>Actualizar</span>
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {['Todos', ...SECTORES_OFICIALES].map((sec) => {
          const conteo =
            sec === 'Todos'
              ? imagenes.length
              : imagenes.filter((i) => i.sector === sec).length;
          const activo = sectorFiltro === sec;
          return (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFiltro(sec)}
              className={`btn btn-sm fw-semibold ${
                activo ? 'btn-dark' : 'btn-outline-secondary bg-white'
              }`}
            >
              {sec} <span className="ms-1 opacity-75">({conteo})</span>
            </button>
          );
        })}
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
        <div className="alert alert-danger py-2 small d-flex justify-content-between align-items-center">
          <span className="d-inline-flex align-items-center gap-2">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </span>
          <button type="button" className="btn-close btn-sm" onClick={() => setError('')} />
        </div>
      )}

      {cargando ? (
        <div className="card border-0 shadow-sm p-5 text-center text-secondary">
          Cargando catálogo visual por sector...
        </div>
      ) : (
        <ListaSectoresCatalogo
          sectoresMostrados={sectoresMostrados}
          imagenes={imagenes}
          subiendoSector={subiendoSector}
          procesandoId={procesandoId}
          categoriaPorSector={categoriaPorSector}
          setCategoriaPorSector={setCategoriaPorSector}
          iniciarSubidaSector={iniciarSubidaSector}
          iniciarReemplazo={iniciarReemplazo}
          setImagenAEliminar={setImagenAEliminar}
          setImagenAmpliada={setImagenAmpliada}
        />
      )}

      <ModalesCatalogoSectores
        imagenAEliminar={imagenAEliminar}
        setImagenAEliminar={setImagenAEliminar}
        eliminando={eliminando}
        confirmarEliminacion={confirmarEliminacion}
        imagenAmpliada={imagenAmpliada}
        setImagenAmpliada={setImagenAmpliada}
      />
    </div>
  );
}
