// Submódulo 5: Gestión administrativa de Actas de Entrega Logística (papelera y borrado físico).
import { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
} from 'lucide-react';
import { URL_BASE, obtenerTokenSistemaAdmin } from '../../../01_Infraestructura_Integrada/api/api';
import TablaYModalActasAdmin from './TablaYModalActasAdmin';

export default function ModuloActasEntregaAdmin({ alSesionExpirada }) {
  const [pestana, setPestana] = useState('activas');
  const [actasActivas, setActasActivas] = useState([]);
  const [actasPapelera, setActasPapelera] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState(null);
  const [descargandoPdfId, setDescargandoPdfId] = useState(null);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  const [actaAEliminarDefinitivo, setActaAEliminarDefinitivo] = useState(null);
  const [eliminandoDefinitivo, setEliminandoDefinitivo] = useState(false);

  const cargarActas = useCallback(async () => {
    setCargando(true);
    try {
      const headers = { 'X-Admin-Token': obtenerTokenSistemaAdmin() };
      const [resActivas, resPapelera] = await Promise.all([
        fetch(`${URL_BASE}/api/admin/actas_entrega`, { headers }),
        fetch(`${URL_BASE}/api/admin/actas_entrega/papelera`, { headers }),
      ]);

      if (resActivas.status === 401 || resPapelera.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!resActivas.ok || !resPapelera.ok) {
        throw new Error('No se pudieron consultar las actas de entrega desde PostgreSQL.');
      }

      const [datosActivas, datosPapelera] = await Promise.all([
        resActivas.json(),
        resPapelera.json(),
      ]);

      setActasActivas(Array.isArray(datosActivas) ? datosActivas : []);
      setActasPapelera(Array.isArray(datosPapelera) ? datosPapelera : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Error al consultar las actas de entrega.');
    } finally {
      setCargando(false);
    }
  }, [alSesionExpirada]);

  useEffect(() => {
    cargarActas();
  }, [cargarActas]);

  const abrirODescargarPdf = async (acta, descargar = false) => {
    setDescargandoPdfId(acta.id_acta);
    setError('');
    const pestanaNueva = !descargar ? window.open('', '_blank') : null;

    try {
      const parametro = descargar ? '?descargar=true' : '';
      const respuesta = await fetch(
        `${URL_BASE}/api/admin/actas_entrega/${acta.id_acta}/pdf${parametro}`,
        {
          headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
        }
      );

      if (respuesta.status === 401) {
        if (pestanaNueva) pestanaNueva.close();
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo obtener el PDF del acta.');
      }

      const blob = await respuesta.blob();
      const urlBlob = window.URL.createObjectURL(blob);

      if (!descargar && pestanaNueva) {
        pestanaNueva.location.href = urlBlob;
      } else {
        if (pestanaNueva) pestanaNueva.close();
        const enlace = document.createElement('a');
        enlace.href = urlBlob;
        enlace.download = `Acta_Entrega_Luxman_${acta.codigo_folio}.pdf`;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
      }

      setTimeout(() => window.URL.revokeObjectURL(urlBlob), 60000);
    } catch (err) {
      if (pestanaNueva) pestanaNueva.close();
      setError(err.message || 'Error al generar o descargar el PDF del acta.');
    } finally {
      setDescargandoPdfId(null);
    }
  };

  const enviarAPapelera = async (acta) => {
    setProcesandoId(acta.id_acta);
    setAviso('');
    setError('');
    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/admin/actas_entrega/${acta.id_acta}/papelera`,
        {
          method: 'PATCH',
          headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
        }
      );

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo enviar el acta a la papelera.');
      }

      const actualizada = await respuesta.json();
      setActasActivas((prev) => prev.filter((a) => a.id_acta !== acta.id_acta));
      setActasPapelera((prev) => [actualizada, ...prev]);
      setAviso(`Acta ${acta.codigo_folio} enviada a la Papelera de Reciclaje.`);
    } catch (err) {
      setError(err.message || 'Error al mover el acta a la papelera.');
    } finally {
      setProcesandoId(null);
    }
  };

  const restaurarDePapelera = async (acta) => {
    setProcesandoId(acta.id_acta);
    setAviso('');
    setError('');
    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/admin/actas_entrega/${acta.id_acta}/restaurar`,
        {
          method: 'PATCH',
          headers: { 'X-Admin-Token': obtenerTokenSistemaAdmin() },
        }
      );

      if (respuesta.status === 401) {
        alSesionExpirada();
        return;
      }

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo restaurar el acta.');
      }

      const restaurada = await respuesta.json();
      setActasPapelera((prev) => prev.filter((a) => a.id_acta !== acta.id_acta));
      setActasActivas((prev) => [restaurada, ...prev]);
      setAviso(`Acta ${restaurada.codigo_folio} restaurada exitosamente a Actas Activas.`);
    } catch (err) {
      setError(err.message || 'Error al restaurar el acta.');
    } finally {
      setProcesandoId(null);
    }
  };

  const confirmarEliminacionDefinitiva = async () => {
    if (!actaAEliminarDefinitivo) return;
    setEliminandoDefinitivo(true);
    setAviso('');
    setError('');

    try {
      const respuesta = await fetch(
        `${URL_BASE}/api/admin/actas_entrega/${actaAEliminarDefinitivo.id_acta}`,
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
        throw new Error(
          (await respuesta.text()) || 'No se pudo eliminar definitivamente el acta.'
        );
      }

      const folioEliminado = actaAEliminarDefinitivo.codigo_folio;
      const idEliminado = actaAEliminarDefinitivo.id_acta;
      setActasPapelera((prev) => prev.filter((a) => a.id_acta !== idEliminado));
      setActaAEliminarDefinitivo(null);
      setAviso(`Acta ${folioEliminado} eliminada definitivamente de la base de datos.`);
    } catch (err) {
      setError(err.message || 'Error al eliminar definitivamente el acta.');
    } finally {
      setEliminandoDefinitivo(false);
    }
  };

  const listaActual = pestana === 'activas' ? actasActivas : actasPapelera;

  return (
    <div className="p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h3 className="fw-bold mb-1">Actas de Entrega Logística</h3>
          <p className="text-secondary small mb-0">
            Control administrativo exclusivo para enviar a papelera, restaurar o eliminar
            definitivamente actas de entrega registradas.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarActas}
          disabled={cargando}
          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
        >
          <RefreshCw size={14} />
          <span>Actualizar</span>
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          onClick={() => setPestana('activas')}
          className={`btn btn-sm fw-semibold d-inline-flex align-items-center gap-2 ${
            pestana === 'activas' ? 'btn-dark' : 'btn-outline-secondary bg-white'
          }`}
        >
          <FileCheck2 size={15} />
          <span>Actas Activas</span>
          <span className="badge rounded-pill text-bg-secondary">{actasActivas.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setPestana('papelera')}
          className={`btn btn-sm fw-semibold d-inline-flex align-items-center gap-2 ${
            pestana === 'papelera' ? 'btn-dark' : 'btn-outline-secondary bg-white'
          }`}
        >
          <Trash2 size={15} />
          <span>Papelera de Reciclaje</span>
          <span className="badge rounded-pill text-bg-secondary">{actasPapelera.length}</span>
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
        <div className="alert alert-danger py-2 small d-flex justify-content-between align-items-center">
          <span className="d-inline-flex align-items-center gap-2">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </span>
          <button type="button" className="btn-close btn-sm" onClick={() => setError('')} />
        </div>
      )}

      <TablaYModalActasAdmin
        cargando={cargando}
        pestana={pestana}
        listaActual={listaActual}
        procesandoId={procesandoId}
        descargandoPdfId={descargandoPdfId}
        abrirODescargarPdf={abrirODescargarPdf}
        enviarAPapelera={enviarAPapelera}
        restaurarDePapelera={restaurarDePapelera}
        actaAEliminarDefinitivo={actaAEliminarDefinitivo}
        setActaAEliminarDefinitivo={setActaAEliminarDefinitivo}
        eliminandoDefinitivo={eliminandoDefinitivo}
        confirmarEliminacionDefinitiva={confirmarEliminacionDefinitiva}
      />
    </div>
  );
}
