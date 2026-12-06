/**
 * Orquestador principal del Panel de Administración Técnica (/admin — Equipo Linuxeros).
 * Gestiona la barra lateral responsiva y enruta la vista activa hacia los 5 submódulos:
 * 1) Catálogo Visual por Sector, 2) Seguridad y Accesos (PIN), 3) Bitácora de Auditoría,
 * 4) Estado del Sistema y Respaldo JSON, y 5) Papelera de Actas de Entrega Logística.
 */
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import './css/PanelSistemaAdmin.css';
import {
  MODULO_INICIAL_ADMIN,
  OPCIONES_MENU_ADMIN,
} from './parametros/parametrosAdmin';
import ModuloCatalogoSectores from './funciones/ModuloCatalogoSectores';
import ModuloSeguridadAccesos from './funciones/ModuloSeguridadAccesos';
import ModuloBitacoraAuditoria from './funciones/ModuloBitacoraAuditoria';
import ModuloEstadoYRespaldo from './funciones/ModuloEstadoYRespaldo';
import ModuloActasEntregaAdmin from './funciones/ModuloActasEntregaAdmin';

function PanelSistemaAdmin({ alCerrarSesion }) {
  const [moduloActual, setModuloActual] = useState(MODULO_INICIAL_ADMIN);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const moduloActivoObj =
    OPCIONES_MENU_ADMIN.find((op) => op.id === moduloActual) || OPCIONES_MENU_ADMIN[0];

  const cambiarModulo = useCallback((idDestino) => {
    setModuloActual(idDestino);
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
            aria-label="Abrir menú de administración"
            aria-expanded={menuAbierto}
          >
            ☰
          </button>
          <span className="luxman-topbar-modulo">{moduloActivoObj.texto}</span>
        </div>
        <span className="luxman-topbar-marca">LUXMAN ADMIN</span>
      </header>

      {/* Fondo semitransparente para cerrar drawer en móvil/tableta */}
      <div
        className={`luxman-erp-backdrop ${menuAbierto ? 'visible' : ''}`}
        onClick={() => setMenuAbierto(false)}
        aria-hidden="true"
      />

      {/* Sidebar oscuro consistente con /directivo */}
      <aside
        className={`luxman-erp-sidebar bg-dark text-white d-flex flex-column p-3 ${
          menuAbierto ? 'abierto' : ''
        }`}
      >
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h5 className="fw-bold mb-0">LUXMAN ADMIN — Linuxeros</h5>
            <small className="text-secondary">Administración Técnica</small>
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
          {OPCIONES_MENU_ADMIN.map((opcion) => (
            <li className="nav-item" key={opcion.id}>
              <button
                type="button"
                onClick={() => cambiarModulo(opcion.id)}
                className={`nav-link w-100 text-start ${
                  moduloActual === opcion.id ? 'active' : 'text-white'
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

      {/* Área principal */}
      <main className="luxman-erp-main bg-light">
        <motion.div
          key={moduloActual}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {moduloActual === 'catalogo' && (
            <ModuloCatalogoSectores alSesionExpirada={alCerrarSesion} />
          )}
          {moduloActual === 'seguridad' && (
            <ModuloSeguridadAccesos alSesionExpirada={alCerrarSesion} />
          )}
          {moduloActual === 'bitacora' && (
            <ModuloBitacoraAuditoria alSesionExpirada={alCerrarSesion} />
          )}
          {moduloActual === 'sistema' && (
            <ModuloEstadoYRespaldo alSesionExpirada={alCerrarSesion} />
          )}
          {moduloActual === 'actas' && (
            <ModuloActasEntregaAdmin alSesionExpirada={alCerrarSesion} />
          )}
        </motion.div>
      </main>
    </div>
  );
}

export default PanelSistemaAdmin;
