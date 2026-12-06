/**
 * Orquestador principal del Panel Directivo (/directivo — Ing. Raúl Romero Juárez).
 * Gestiona la navegación lateral responsiva de LUXMAN ERP e integra los 7 submódulos:
 * Dashboard Ejecutivo, Calculadora Técnica, Solicitudes Clientes, Generador de Membretes,
 * Ventas y Proyectos, Acta de Entrega Logística y Directorio de Clientes.
 */
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import DashboardEjecutivo from '../dashboard/DashboardEjecutivo';
import VentasProyectos from '../ventas_proyectos/VentasProyectos';
import FormularioCotizacion from '../../ingenieria/cotizacion/FormularioCotizacion';
import ChatMemebretes from '../../ingenieria/chat_membretes/ChatMemebretes';
import ActaEntregaLogistica from '../../logistica/ActaEntregaLogistica';
import {
  SUBMODULO_INICIAL_PANEL,
  OPCIONES_MENU_DIRECTIVO,
} from './parametros/parametrosPanelRaul';
import DirectorioClientes from './funciones/DirectorioClientes';
import SolicitudesClientes from './funciones/SolicitudesClientes';

function PanelRaul({ alCerrarSesion }) {
  const [submoduloActual, setSubmoduloActual] = useState(SUBMODULO_INICIAL_PANEL);
  const [borradorProyecto, setBorradorProyecto] = useState(null);
  const [idProyectoParaActa, setIdProyectoParaActa] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const moduloActivoObj =
    OPCIONES_MENU_DIRECTIVO.find((op) => op.id === submoduloActual) || OPCIONES_MENU_DIRECTIVO[0];

  const cambiarSubmodulo = useCallback((idDestino) => {
    setSubmoduloActual(idDestino);
    setMenuAbierto(false);
  }, []);

  useEffect(() => {
    if (!menuAbierto) {
      document.body.style.removeProperty('overflow');
      return;
    }

    document.body.style.overflow = 'hidden';
    const manejarTecla = (e) => {
      if (e.key === 'Escape') setMenuAbierto(false);
    };
    window.addEventListener('keydown', manejarTecla);
    return () => {
      document.body.style.removeProperty('overflow');
      window.removeEventListener('keydown', manejarTecla);
    };
  }, [menuAbierto]);

  return (
    <div className="luxman-erp-layout">
      {/* Barra superior móvil / tableta (< 1024px) */}
      <header className="luxman-erp-topbar">
        <div className="luxman-topbar-izq">
          <button
            type="button"
            className="luxman-btn-hamburguesa"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
            aria-label="Abrir menú de navegación"
            aria-expanded={menuAbierto}
          >
            ☰
          </button>
          <span className="luxman-topbar-modulo">{moduloActivoObj.texto}</span>
        </div>
        <span className="luxman-topbar-marca">LUXMAN ERP</span>
      </header>

      {/* Fondo semitransparente para cerrar drawer al tocar fuera */}
      <div
        className={`luxman-erp-backdrop ${menuAbierto ? 'visible' : ''}`}
        onClick={() => setMenuAbierto(false)}
        aria-hidden="true"
      />

      {/* Sidebar fijo en escritorio / drawer en móvil y tableta */}
      <aside
        className={`luxman-erp-sidebar bg-dark text-white d-flex flex-column p-3 ${
          menuAbierto ? 'abierto' : ''
        }`}
      >
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h5 className="fw-bold mb-0">LUXMAN ERP</h5>
            <small className="text-secondary">Bienvenido Ing. Raúl</small>
          </div>
          <button
            type="button"
            className="luxman-drawer-cerrar"
            onClick={() => setMenuAbierto(false)}
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>

        <ul className="nav nav-pills flex-column gap-1 mb-4">
          {OPCIONES_MENU_DIRECTIVO.map((opcion) => (
            <li className="nav-item" key={opcion.id}>
              <button
                type="button"
                onClick={() => cambiarSubmodulo(opcion.id)}
                className={`nav-link w-100 text-start ${
                  submoduloActual === opcion.id ? 'active' : 'text-white'
                }`}
              >
                {opcion.texto}
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => {
            setMenuAbierto(false);
            alCerrarSesion();
          }}
          className="btn btn-outline-light btn-sm mt-auto"
        >
          Cerrar sesión
        </button>
      </aside>

      {/* Contenido principal */}
      <main className="luxman-erp-main bg-light">
        <motion.div
          key={submoduloActual}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {submoduloActual === 'dashboard' && (
            <DashboardEjecutivo alCambiarSubmodulo={cambiarSubmodulo} />
          )}
          {submoduloActual === 'cotizador' && <FormularioCotizacion />}
          {submoduloActual === 'memebretes' && <ChatMemebretes />}
          {submoduloActual === 'solicitudes' && (
            <SolicitudesClientes alSesionExpirada={alCerrarSesion} />
          )}
          {submoduloActual === 'ventas' && (
            <VentasProyectos
              borradorInicial={borradorProyecto}
              alConsumirBorrador={() => setBorradorProyecto(null)}
              alIrAActaEntrega={(idProyecto) => {
                setIdProyectoParaActa(idProyecto);
                cambiarSubmodulo('acta');
              }}
            />
          )}
          {submoduloActual === 'crm' && <DirectorioClientes />}
          {submoduloActual === 'acta' && (
            <ActaEntregaLogistica
              idProyectoPreseleccionado={idProyectoParaActa}
              alConsumirPreseleccion={() => setIdProyectoParaActa(null)}
              alIrAVentas={() => cambiarSubmodulo('ventas')}
            />
          )}
        </motion.div>
      </main>
    </div>
  );
}

export default PanelRaul;
