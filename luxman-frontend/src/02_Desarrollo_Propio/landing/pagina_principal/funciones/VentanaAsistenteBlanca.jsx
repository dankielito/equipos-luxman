// Ventana conversacional de 4 pasos con barra superior de pestañas tipo navegador.
import { useState, useRef, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SUBSECTORES_OTROS_CHAT } from '../parametros/parametrosAsistenteCotizacion';
import {
  obtenerSugerenciasProductos,
  obtenerSugerenciasTermicas,
  construirResumenGuiadoPaso3,
} from './helpersLanding';
import PasosAsistenteCotizacion from './PasosAsistenteCotizacion';

export default function VentanaAsistenteBlanca({
  paso,
  setPaso,
  datosChat,
  setDatosChat,
  estadoEnvio,
  errorEnvio,
  idSolicitudCreada,
  folioCreado,
  alEnviarSolicitud,
  alReiniciar,
  compacto = false,
}) {
  const [avisoPaso3, setAvisoPaso3] = useState('');
  const [mostrarSubsectoresOtros, setMostrarSubsectoresOtros] = useState(false);
  const inputPersonalizadoRef = useRef(null);

  useEffect(() => {
    if (!datosChat.sector) {
      setMostrarSubsectoresOtros(false);
    }
  }, [datosChat.sector]);

  const otrosDesplegado =
    mostrarSubsectoresOtros || SUBSECTORES_OTROS_CHAT.includes(datosChat.sector);

  const sugerenciasProducto = obtenerSugerenciasProductos(
    datosChat.sector,
    datosChat.tipo_equipo
  );
  const sugerenciasTermicas = obtenerSugerenciasTermicas(
    datosChat.sector,
    datosChat.tipo_equipo
  );
  const resumenGuiadoPaso3 = construirResumenGuiadoPaso3(datosChat);

  const seleccionarCapacidadRapida = (cap) => {
    setAvisoPaso3('');
    setDatosChat((prev) => ({
      ...prev,
      es_capacidad_personalizada: false,
      litros_personalizados: '',
      capacidad_litros: cap,
    }));
  };

  const activarCapacidadPersonalizada = () => {
    setAvisoPaso3('');
    setDatosChat((prev) => {
      const formateado = prev.litros_personalizados
        ? `${prev.litros_personalizados.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} L`
        : '';
      return {
        ...prev,
        es_capacidad_personalizada: true,
        capacidad_litros: formateado,
      };
    });
    setTimeout(() => inputPersonalizadoRef.current?.focus(), 30);
  };

  const manejarCambioLitrosPersonalizados = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, '').replace(/^0+/, '');
    const formateado = soloDigitos
      ? `${soloDigitos.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} L`
      : '';
    setAvisoPaso3('');
    setDatosChat((prev) => ({
      ...prev,
      es_capacidad_personalizada: true,
      litros_personalizados: soloDigitos,
      capacidad_litros: formateado,
    }));
  };

  const avanzarPaso3 = (e) => {
    e.preventDefault();
    if (!datosChat.capacidad_litros.trim()) {
      setAvisoPaso3(
        datosChat.es_capacidad_personalizada
          ? 'Ingresa los litros exactos (solo números) para continuar.'
          : 'Selecciona una capacidad rápida o el botón Personalizado.'
      );
      if (datosChat.es_capacidad_personalizada && inputPersonalizadoRef.current) {
        inputPersonalizadoRef.current.focus();
      }
      return;
    }
    setAvisoPaso3('');
    setPaso(4);
  };

  const etiquetaReferencia = folioCreado || (idSolicitudCreada ? `#${idSolicitudCreada}` : '');

  const paso1Completado = Boolean(datosChat.sector);
  const paso2Completado = paso1Completado && Boolean(datosChat.tipo_equipo);
  const paso3Completado =
    paso2Completado && Boolean(datosChat.capacidad_litros && datosChat.capacidad_litros.trim());
  const datosContactoValidos = Boolean(
    datosChat.nombre.trim() &&
      datosChat.telefono.replace(/\D/g, '').length === 10 &&
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(datosChat.correo.trim())
  );
  const paso4Completado =
    paso3Completado && (estadoEnvio === 'exito' || datosContactoValidos);

  const resumenContacto = (datosChat.empresa || '').trim() || datosChat.nombre.trim();

  const pestanasProgreso = [
    {
      numero: 1,
      etiquetaBase: '1. Sector',
      completada: paso1Completado && (paso !== 1 || estadoEnvio === 'exito'),
      activa: estadoEnvio !== 'exito' && paso === 1,
      desbloqueada: paso1Completado,
      mostrarPalomitaActiva: false,
      valorResumen: datosChat.sector,
    },
    {
      numero: 2,
      etiquetaBase: '2. Equipo',
      completada: paso2Completado && (paso !== 2 || estadoEnvio === 'exito'),
      activa: estadoEnvio !== 'exito' && paso === 2,
      desbloqueada: paso1Completado,
      mostrarPalomitaActiva: false,
      valorResumen: datosChat.tipo_equipo,
    },
    {
      numero: 3,
      etiquetaBase: '3. Especificaciones',
      completada: paso3Completado && (paso !== 3 || estadoEnvio === 'exito'),
      activa: estadoEnvio !== 'exito' && paso === 3,
      desbloqueada: paso2Completado,
      mostrarPalomitaActiva: false,
      valorResumen: datosChat.capacidad_litros
        ? `${datosChat.capacidad_litros} · ${datosChat.tipo_fondo}`
        : '',
    },
    {
      numero: 4,
      etiquetaBase: '4. Contacto',
      completada: paso4Completado && (paso !== 4 || estadoEnvio === 'exito'),
      activa: estadoEnvio !== 'exito' && paso === 4,
      desbloqueada: paso3Completado,
      mostrarPalomitaActiva: paso === 4 && datosContactoValidos,
      valorResumen: resumenContacto || '4. Contacto',
    },
  ];

  const mostrarBotonRegresar = estadoEnvio !== 'exito' && paso >= 2;

  return (
    <div className={`lx-chat-shell ${compacto ? 'lx-chat-shell-compact' : ''}`}>
      <div className="lx-chat-tabs-bar" role="tablist" aria-label="Progreso de cotización">
        <div className="lx-chat-tabs-left">
          {pestanasProgreso.map((tab) => {
            const puedeIrAPaso =
              estadoEnvio !== 'exito' && !tab.activa && (tab.completada || tab.desbloqueada);
            const claseEstadoTab = tab.activa
              ? 'activa'
              : tab.completada
              ? 'completada'
              : tab.desbloqueada
              ? 'disponible'
              : 'bloqueada';

            return (
              <button
                key={tab.numero}
                type="button"
                role="tab"
                aria-selected={tab.activa}
                disabled={!puedeIrAPaso && !tab.activa}
                onClick={() => {
                  if (puedeIrAPaso) {
                    setAvisoPaso3('');
                    setPaso(tab.numero);
                  }
                }}
                className={`lx-browser-tab ${claseEstadoTab}`}
                title={
                  tab.completada
                    ? `${tab.etiquetaBase}: ${tab.valorResumen} (clic para cambiar)`
                    : tab.etiquetaBase
                }
              >
                {tab.completada ? (
                  <>
                    <span className="lx-tab-check" aria-hidden="true">
                      ✓
                    </span>
                    <span className="lx-tab-value">{tab.valorResumen}</span>
                  </>
                ) : (
                  <>
                    {tab.mostrarPalomitaActiva && (
                      <span className="lx-tab-check" aria-hidden="true">
                        ✓
                      </span>
                    )}
                    <span className="lx-tab-label">
                      {tab.mostrarPalomitaActiva && resumenContacto
                        ? resumenContacto
                        : tab.etiquetaBase}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {mostrarBotonRegresar && (
          <button
            type="button"
            onClick={() => {
              setAvisoPaso3('');
              setPaso((prev) => Math.max(1, prev - 1));
            }}
            className="lx-browser-tab lx-browser-tab-back"
          >
            <ArrowLeft size={14} />
            <span>Regresar</span>
          </button>
        )}
      </div>

      <div
        className={`lx-chat-window ${compacto ? 'lx-chat-window-compact' : ''} ${
          mostrarBotonRegresar ? 'con-tab-derecha' : ''
        }`}
      >
        <div className="lx-chat-topbar">
          <span className="lx-chat-topbar-title">Asistente de Ingeniería Luxman</span>
          {estadoEnvio !== 'exito' && (
            <span className="lx-chat-step-indicator">Paso 0{paso} / 04</span>
          )}
        </div>

        <div className="lx-chat-body">
          <div className="lx-chat-prompt">
            Indica las especificaciones generales de tu equipo para preparar tu propuesta técnica.
          </div>

          <PasosAsistenteCotizacion
            paso={paso}
            setPaso={setPaso}
            datosChat={datosChat}
            setDatosChat={setDatosChat}
            estadoEnvio={estadoEnvio}
            errorEnvio={errorEnvio}
            etiquetaReferencia={etiquetaReferencia}
            folioCreado={folioCreado}
            resumenGuiadoPaso3={resumenGuiadoPaso3}
            otrosDesplegado={otrosDesplegado}
            mostrarSubsectoresOtros={mostrarSubsectoresOtros}
            setMostrarSubsectoresOtros={setMostrarSubsectoresOtros}
            sugerenciasProducto={sugerenciasProducto}
            sugerenciasTermicas={sugerenciasTermicas}
            avisoPaso3={avisoPaso3}
            inputPersonalizadoRef={inputPersonalizadoRef}
            seleccionarCapacidadRapida={seleccionarCapacidadRapida}
            activarCapacidadPersonalizada={activarCapacidadPersonalizada}
            manejarCambioLitrosPersonalizados={manejarCambioLitrosPersonalizados}
            avanzarPaso3={avanzarPaso3}
            alEnviarSolicitud={alEnviarSolicitud}
            alReiniciar={alReiniciar}
          />
        </div>
      </div>
    </div>
  );
}
