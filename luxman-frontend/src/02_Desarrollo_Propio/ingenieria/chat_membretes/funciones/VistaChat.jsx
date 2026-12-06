// Subvista 1 de Membretes: Conversación interactiva para generar y corregir PDFs con membrete.
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SendHorizontal,
  Sparkles,
  AlertCircle,
  Loader2,
  CheckCircle2,
  FileCheck2,
  UserPlus,
} from 'lucide-react';
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';
import {
  OPCION_NUEVO_CLIENTE,
  REGEX_INSTRUCCION_CORRECCION,
  ALTURA_MAXIMA_CAJA_TEXTO,
  MENSAJE_BIENVENIDA,
  PLACEHOLDER_TEXTO_INICIAL,
  PLACEHOLDER_TEXTO_CORRECCION,
  FORMULARIO_NUEVO_CLIENTE_INICIAL,
} from '../parametros/parametrosMembretes';
import {
  obtenerUrlPdf,
  extraerMensajeError,
  obtenerAtencionDeCliente,
} from './helpersMembretes';
import VisorPdf from './VisorPdf';
import ModalNuevoClienteRapido from './ModalNuevoClienteRapido';

export default function VistaChat({ activa = true }) {
  const [listaMensajes, setListaMensajes] = useState([MENSAJE_BIENVENIDA]);
  const [textoEntrada, setTextoEntrada] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [idDocumentoActivo, setIdDocumentoActivo] = useState(null);

  const [clientes, setClientes] = useState([]);
  const [cargandoClientes, setCargandoClientes] = useState(true);
  const [clienteSeleccionado, setClienteSeleccionado] = useState('');
  const [atencion, setAtencion] = useState('');
  const [avisoDestinatario, setAvisoDestinatario] = useState('');

  const [mostrarModalCliente, setMostrarModalCliente] = useState(false);
  const [guardandoCliente, setGuardandoCliente] = useState(false);
  const [errorModalCliente, setErrorModalCliente] = useState('');
  const [formNuevoCliente, setFormNuevoCliente] = useState(FORMULARIO_NUEVO_CLIENTE_INICIAL);

  const contadorMensajes = useRef(0);
  const refFinalChat = useRef(null);
  const refCajaTexto = useRef(null);
  const refSelectorCliente = useRef(null);

  const cargarClientesDirectorio = useCallback(async () => {
    setCargandoClientes(true);
    try {
      const respuesta = await fetch(`${URL_BASE}/api/clientes`, { cache: 'no-store' });
      if (!respuesta.ok) return;
      const datos = await respuesta.json();
      setClientes(Array.isArray(datos) ? datos : []);
    } catch {
      // silencioso si aún carga el backend
    } finally {
      setCargandoClientes(false);
    }
  }, []);

  useEffect(() => {
    if (activa) {
      cargarClientesDirectorio();
    }
  }, [activa, cargarClientesDirectorio]);

  useEffect(() => {
    const recargarEnFoco = () => {
      if (document.visibilityState === 'visible') {
        cargarClientesDirectorio();
      }
    };
    window.addEventListener('focus', recargarEnFoco);
    document.addEventListener('visibilitychange', recargarEnFoco);
    return () => {
      window.removeEventListener('focus', recargarEnFoco);
      document.removeEventListener('visibilitychange', recargarEnFoco);
    };
  }, [cargarClientesDirectorio]);

  useEffect(() => {
    refFinalChat.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [listaMensajes]);

  useEffect(() => {
    const caja = refCajaTexto.current;
    if (!caja) return;
    caja.style.height = 'auto';
    caja.style.height = `${Math.min(caja.scrollHeight, ALTURA_MAXIMA_CAJA_TEXTO)}px`;
  }, [textoEntrada]);

  const abrirModalNuevoCliente = () => {
    setFormNuevoCliente(FORMULARIO_NUEVO_CLIENTE_INICIAL);
    setErrorModalCliente('');
    setMostrarModalCliente(true);
  };

  const manejarCambioSelectorCliente = (evento) => {
    const valor = evento.target.value;
    if (valor === OPCION_NUEVO_CLIENTE) {
      abrirModalNuevoCliente();
      return;
    }
    setClienteSeleccionado(valor);
    if (!valor) {
      setAtencion('');
    } else {
      const encontrado = clientes.find(
        (cl) => (cl.nombre_cliente || '').trim().toLowerCase() === valor.trim().toLowerCase()
      );
      setAtencion(obtenerAtencionDeCliente(encontrado));
    }
    setAvisoDestinatario('');
  };

  const guardarNuevoClienteRapido = async (evento) => {
    evento.preventDefault();
    const nombreLimpio = formNuevoCliente.nombre_cliente.trim();
    if (!nombreLimpio) {
      setErrorModalCliente('Ingresa el nombre o razón social del cliente.');
      return;
    }

    setGuardandoCliente(true);
    setErrorModalCliente('');

    try {
      const respuesta = await fetch(`${URL_BASE}/api/clientes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_cliente: nombreLimpio,
          nombre_contacto: formNuevoCliente.nombre_contacto.trim() || 'Por definir',
          sector: formNuevoCliente.sector,
          correo: formNuevoCliente.correo.trim() || null,
          telefono: formNuevoCliente.telefono.trim() || null,
        }),
      });

      if (!respuesta.ok) {
        throw new Error(await extraerMensajeError(respuesta));
      }

      const creado = await respuesta.json();
      setClientes((prev) => {
        const sinDuplicado = prev.filter((c) => c.id_cliente !== creado.id_cliente);
        return [...sinDuplicado, creado].sort((a, b) =>
          (a.nombre_cliente || '').localeCompare(b.nombre_cliente || '', 'es')
        );
      });
      setClienteSeleccionado(creado.nombre_cliente);
      setAtencion(obtenerAtencionDeCliente(creado));
      setAvisoDestinatario('');
      setMostrarModalCliente(false);
    } catch (err) {
      setErrorModalCliente(err.message || 'No se pudo registrar el cliente.');
    } finally {
      setGuardandoCliente(false);
    }
  };

  const generarIdMensaje = () => `m-${++contadorMensajes.current}`;

  const enviarMensaje = useCallback(async () => {
    const textoLimpio = textoEntrada.trim();
    if (!textoLimpio || enviando) return;

    const esCorreccionSobreActivo =
      Boolean(idDocumentoActivo) && REGEX_INSTRUCCION_CORRECCION.test(textoLimpio);

    if (!esCorreccionSobreActivo && !clienteSeleccionado.trim()) {
      setAvisoDestinatario(
        'Selecciona el cliente en el campo "Para" (o elige "+ Agregar nuevo cliente") antes de generar el PDF.'
      );
      refSelectorCliente.current?.focus();
      return;
    }

    setAvisoDestinatario('');
    const idTemporal = generarIdMensaje();
    setTextoEntrada('');
    setEnviando(true);
    setListaMensajes((anteriores) => [
      ...anteriores,
      { id: generarIdMensaje(), rol: 'usuario', tipo: 'texto', texto: textoLimpio },
      { id: idTemporal, rol: 'ia', tipo: 'cargando' },
    ]);

    const actualizarRespuesta = (datosNuevos) =>
      setListaMensajes((anteriores) =>
        anteriores.map((msg) =>
          msg.id === idTemporal ? { ...datosNuevos, id: idTemporal, rol: 'ia' } : msg
        )
      );

    try {
      const respuesta = await fetch(`${URL_BASE}/api/memebretes/procesar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje: textoLimpio,
          id_documento_actual: idDocumentoActivo,
          nombre_cliente: clienteSeleccionado.trim() || null,
          atencion: atencion.trim(),
        }),
      });
      if (!respuesta.ok) throw new Error(await extraerMensajeError(respuesta));

      const datos = await respuesta.json();
      const urlPdf = await obtenerUrlPdf(datos.id_documento);
      setIdDocumentoActivo(datos.id_documento);
      actualizarRespuesta({
        tipo: 'pdf',
        texto: datos.mensaje,
        pdf: { url: urlPdf, nombre: datos.nombre_archivo },
      });
    } catch (error) {
      actualizarRespuesta({
        tipo: 'error',
        texto: error.message || 'Ocurrió un error inesperado.',
      });
    } finally {
      setEnviando(false);
    }
  }, [textoEntrada, enviando, idDocumentoActivo, clienteSeleccionado, atencion]);

  const manejarTeclaEnter = (evento) => {
    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault();
      enviarMensaje();
    }
  };

  return (
    <>
      <div className="mb-destinatario-barra">
        <div className="mb-destinatario-grid">
          <div className="mb-campo-destinatario">
            <label htmlFor="mb-select-para" className="mb-destinatario-label">
              Para <span className="mb-requerido">*</span>
            </label>
            <div className="mb-para-controles">
              <select
                id="mb-select-para"
                ref={refSelectorCliente}
                className="mb-destinatario-select"
                value={clienteSeleccionado}
                onFocus={cargarClientesDirectorio}
                onChange={manejarCambioSelectorCliente}
                disabled={enviando}
              >
                <option value="">
                  {cargandoClientes
                    ? 'Cargando directorio de clientes...'
                    : '— Selecciona un cliente del directorio —'}
                </option>
                {clientes.map((cl) => (
                  <option key={cl.id_cliente} value={cl.nombre_cliente}>
                    {cl.nombre_cliente}
                  </option>
                ))}
                <option value={OPCION_NUEVO_CLIENTE}>+ Agregar nuevo cliente</option>
              </select>
              <button
                type="button"
                className="mb-btn-nuevo-cliente"
                onClick={abrirModalNuevoCliente}
                disabled={enviando}
                title="Agregar nuevo cliente al Directorio de Clientes"
              >
                <UserPlus size={15} strokeWidth={2} />
                <span>+ Agregar nuevo cliente</span>
              </button>
            </div>
          </div>

          <div className="mb-campo-destinatario">
            <label htmlFor="mb-input-atencion" className="mb-destinatario-label">
              Atención
            </label>
            <input
              id="mb-input-atencion"
              type="text"
              className="mb-destinatario-input"
              maxLength={200}
              value={atencion}
              onChange={(evento) => setAtencion(evento.target.value)}
              placeholder="Nombre del cliente"
              disabled={enviando}
            />
          </div>
        </div>

        {avisoDestinatario && (
          <div className="mb-destinatario-alerta">
            <AlertCircle size={15} strokeWidth={2} />
            <span>{avisoDestinatario}</span>
          </div>
        )}
      </div>

      <ModalNuevoClienteRapido
        mostrarModalCliente={mostrarModalCliente}
        setMostrarModalCliente={setMostrarModalCliente}
        guardandoCliente={guardandoCliente}
        errorModalCliente={errorModalCliente}
        formNuevoCliente={formNuevoCliente}
        setFormNuevoCliente={setFormNuevoCliente}
        guardarNuevoClienteRapido={guardarNuevoClienteRapido}
      />

      <div className="mb-mensajes" id="chat-mensajes">
        {listaMensajes.map((mensaje) => (
          <div key={mensaje.id} className={`mb-fila mb-fila-${mensaje.rol}`}>
            {mensaje.rol === 'ia' && (
              <div className="mb-avatar" title="Asistente Luxman">
                <Sparkles size={16} strokeWidth={2} />
              </div>
            )}
            <div
              className={`mb-burbuja mb-burbuja-${mensaje.rol} ${
                mensaje.tipo === 'error' ? 'mb-error' : ''
              } ${mensaje.tipo === 'pdf' ? 'mb-burbuja-pdf' : ''}`}
            >
              {mensaje.tipo === 'cargando' && (
                <div className="mb-escribiendo" aria-label="Generando PDF">
                  <Loader2 size={16} className="mb-spinner" />
                  <span className="mb-escribiendo-texto">Generando documento con membrete…</span>
                </div>
              )}
              {mensaje.tipo !== 'cargando' && mensaje.texto && (
                <div className="mb-texto-contenedor">
                  {mensaje.tipo === 'error' && (
                    <AlertCircle size={18} strokeWidth={2} className="mb-icono-estado-error" />
                  )}
                  {mensaje.tipo === 'pdf' && (
                    <CheckCircle2 size={18} strokeWidth={2} className="mb-icono-estado-ok" />
                  )}
                  <p className="mb-texto">{mensaje.texto}</p>
                </div>
              )}
              {mensaje.tipo === 'pdf' && (
                <VisorPdf url={mensaje.pdf.url} nombre={mensaje.pdf.nombre} />
              )}
            </div>
          </div>
        ))}
        <div ref={refFinalChat} />
      </div>

      <div className="mb-entrada-wrapper">
        <form
          className="mb-entrada"
          onSubmit={(evento) => {
            evento.preventDefault();
            enviarMensaje();
          }}
        >
          <textarea
            id="chat-input"
            ref={refCajaTexto}
            rows={1}
            value={textoEntrada}
            onChange={(evento) => setTextoEntrada(evento.target.value)}
            onKeyDown={manejarTeclaEnter}
            placeholder={
              idDocumentoActivo ? PLACEHOLDER_TEXTO_CORRECCION : PLACEHOLDER_TEXTO_INICIAL
            }
            disabled={enviando}
          />
          <button
            id="chat-enviar"
            type="submit"
            className="mb-enviar"
            disabled={enviando || !textoEntrada.trim()}
            aria-label="Enviar"
            title="Enviar mensaje"
          >
            {enviando ? (
              <Loader2 size={18} strokeWidth={2} className="mb-spinner" />
            ) : (
              <SendHorizontal size={18} strokeWidth={2} />
            )}
          </button>
        </form>
        <div className="mb-entrada-pie">
          <span>
            Presiona <strong>Enter</strong> para enviar o <strong>Shift + Enter</strong> para salto
            de línea
          </span>
          {idDocumentoActivo && (
            <span className="mb-estado-doc-activo">
              <FileCheck2 size={13} strokeWidth={2} /> Documento activo listo para correcciones
            </span>
          )}
        </div>
      </div>
    </>
  );
}
