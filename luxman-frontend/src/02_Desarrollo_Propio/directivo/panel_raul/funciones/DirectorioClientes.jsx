// Submódulo CRM: Directorio de Clientes conectado a PostgreSQL.
import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, Loader2, Trash2, Settings2 } from 'lucide-react';
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';
import { SECTORES_LUXMAN } from '../../ventas_proyectos/parametros/parametrosVentasProyectos';
import { FORMULARIO_CLIENTE_INICIAL } from '../parametros/parametrosPanelRaul';
import FormularioEditorCliente from './FormularioEditorCliente';

export default function DirectorioClientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  const [sectorFiltro, setSectorFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const [modoEditor, setModoEditor] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [formCliente, setFormCliente] = useState(FORMULARIO_CLIENTE_INICIAL);

  const cargarClientes = useCallback(async () => {
    setCargando(true);
    try {
      const respuesta = await fetch(`${URL_BASE}/api/clientes`, { cache: 'no-store' });
      if (!respuesta.ok) throw new Error();
      const datos = await respuesta.json();
      setClientes(Array.isArray(datos) ? datos : []);
      setError('');
    } catch {
      setError('No se pudo cargar el directorio de clientes desde PostgreSQL.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarClientes();
    const recargarEnFoco = () => {
      if (document.visibilityState === 'visible') {
        cargarClientes();
      }
    };
    window.addEventListener('focus', recargarEnFoco);
    document.addEventListener('visibilitychange', recargarEnFoco);
    return () => {
      window.removeEventListener('focus', recargarEnFoco);
      document.removeEventListener('visibilitychange', recargarEnFoco);
    };
  }, [cargarClientes]);

  const abrirNuevo = () => {
    setModoEditor('nuevo');
    setFormCliente(FORMULARIO_CLIENTE_INICIAL);
    setError('');
  };

  const abrirEdicion = (cl) => {
    const contactoActual = (cl.nombre_contacto || '').trim();
    setModoEditor(cl.id_cliente);
    setFormCliente({
      nombre_cliente: cl.nombre_cliente || '',
      nombre_contacto:
        contactoActual && contactoActual.toLowerCase() !== 'por definir' ? contactoActual : '',
      sector: cl.sector || 'Otro',
      rfc_cliente: cl.rfc_cliente || '',
      telefono: cl.telefono || '',
      correo: cl.correo || '',
    });
    setError('');
  };

  const guardarCliente = async (evento) => {
    evento.preventDefault();
    if (!formCliente.nombre_cliente.trim()) {
      setError('El nombre o razón social del cliente es obligatorio.');
      return;
    }

    setGuardando(true);
    setError('');
    try {
      const esNuevo = modoEditor === 'nuevo';
      const url = esNuevo
        ? `${URL_BASE}/api/clientes`
        : `${URL_BASE}/api/clientes/${modoEditor}`;
      const metodo = esNuevo ? 'POST' : 'PUT';

      const respuesta = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_cliente: formCliente.nombre_cliente.trim(),
          nombre_contacto: formCliente.nombre_contacto.trim() || 'Por definir',
          sector: formCliente.sector,
          rfc_cliente: formCliente.rfc_cliente.trim() || null,
          telefono: formCliente.telefono.trim() || null,
          correo: formCliente.correo.trim() || null,
        }),
      });

      if (!respuesta.ok) {
        throw new Error((await respuesta.text()) || 'No se pudo guardar el cliente.');
      }

      setAviso(esNuevo ? 'Cliente agregado al directorio.' : 'Datos del cliente actualizados.');
      setModoEditor(null);
      await cargarClientes();
    } catch (err) {
      setError(err.message || 'Error al guardar el cliente.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarCliente = async (cl) => {
    if (!window.confirm(`¿Eliminar a "${cl.nombre_cliente}" del directorio?`)) return;
    try {
      const respuesta = await fetch(`${URL_BASE}/api/clientes/${cl.id_cliente}`, {
        method: 'DELETE',
      });
      if (!respuesta.ok) throw new Error(await respuesta.text());
      setAviso(`Cliente "${cl.nombre_cliente}" eliminado.`);
      if (modoEditor === cl.id_cliente) setModoEditor(null);
      await cargarClientes();
    } catch (err) {
      setError('No se pudo eliminar el cliente: ' + err.message);
    }
  };

  const clientesFiltrados = clientes.filter((cl) => {
    const cumpleSector =
      sectorFiltro === 'Todos' ||
      (cl.sector || 'Otro').toLowerCase() === sectorFiltro.toLowerCase();
    const termino = busqueda.trim().toLowerCase();
    const cumpleBusqueda =
      !termino ||
      (cl.nombre_cliente || '').toLowerCase().includes(termino) ||
      (cl.nombre_contacto || '').toLowerCase().includes(termino) ||
      (cl.rfc_cliente || '').toLowerCase().includes(termino) ||
      (cl.correo || '').toLowerCase().includes(termino);
    return cumpleSector && cumpleBusqueda;
  });

  return (
    <div className="p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h3 className="fw-bold mb-1">Directorio de Clientes</h3>
          <p className="text-secondary small mb-0">
            Catálogo real conectado a PostgreSQL con clasificación por sector industrial y datos fiscales/contacto.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button type="button" onClick={abrirNuevo} className="btn btn-primary btn-sm fw-semibold">
            + Nuevo cliente
          </button>
          <button
            type="button"
            onClick={cargarClientes}
            disabled={cargando}
            className="btn btn-outline-secondary btn-sm"
          >
            Actualizar
          </button>
        </div>
      </div>

      {aviso && (
        <div className="alert alert-success py-2 small d-flex justify-content-between align-items-center">
          <span>{aviso}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAviso('')} />
        </div>
      )}

      {error && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <FormularioEditorCliente
        modoEditor={modoEditor}
        formCliente={formCliente}
        setFormCliente={setFormCliente}
        guardando={guardando}
        guardarCliente={guardarCliente}
        alCancelar={() => setModoEditor(null)}
      />

      <div className="row g-3 mb-3">
        <div className="col-md-5">
          <label className="form-label fw-semibold small mb-1">Filtrar por sector</label>
          <select
            className="form-select"
            value={sectorFiltro}
            onChange={(e) => setSectorFiltro(e.target.value)}
          >
            <option value="Todos">Todos los sectores</option>
            {SECTORES_LUXMAN.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-7">
          <label className="form-label fw-semibold small mb-1">Buscar cliente</label>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por empresa, nombre del cliente, RFC o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Cliente / Razón Social</th>
                <th>Nombre del cliente</th>
                <th>Sector</th>
                <th>RFC</th>
                <th>Contacto</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td colSpan="7" className="text-center text-secondary py-4">
                    <Loader2 size={18} className="mb-spinner me-2" />
                    Cargando clientes...
                  </td>
                </tr>
              )}

              {!cargando &&
                clientesFiltrados.map((cl, idx) => {
                  const textoContacto = (cl.nombre_contacto || '').trim() || 'Por definir';
                  const esPorDefinir = textoContacto.toLowerCase() === 'por definir';
                  return (
                    <tr key={cl.id_cliente}>
                      <td>{idx + 1}</td>
                      <td className="fw-semibold text-dark">{cl.nombre_cliente}</td>
                      <td className={esPorDefinir ? 'text-secondary' : 'text-dark'}>
                        {textoContacto}
                      </td>
                      <td>
                        <span className="badge text-bg-light border text-dark">
                          {cl.sector || 'Otro'}
                        </span>
                      </td>
                      <td className="font-monospace">{cl.rfc_cliente || '—'}</td>
                      <td>
                        {cl.correo && (
                          <a href={`mailto:${cl.correo}`} className="d-block text-break">
                            {cl.correo}
                          </a>
                        )}
                        {cl.telefono && <a href={`tel:${cl.telefono}`}>{cl.telefono}</a>}
                        {!cl.correo && !cl.telefono && <span className="text-secondary">—</span>}
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => abrirEdicion(cl)}
                            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                          >
                            <Settings2 size={14} />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => eliminarCliente(cl)}
                            className="btn btn-outline-danger btn-sm"
                            title="Eliminar cliente"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

              {!cargando && clientesFiltrados.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center text-secondary py-4">
                    No hay clientes registrados con esos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
