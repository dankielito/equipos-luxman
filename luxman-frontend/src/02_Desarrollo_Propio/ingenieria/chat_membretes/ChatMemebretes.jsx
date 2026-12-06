/**
 * Orquestador principal del Generador de Membretes Ejecutivos (PDF Editable).
 * Administra la navegación superior entre las 3 vistas operativas:
 * 1) Generar PDF (asistente conversacional), 2) Historial de PDF y 3) Papelera / Recuperar.
 */
import { useState } from 'react';
import { History, Sparkles, Trash2 } from 'lucide-react';
import './css/ChatMemebretes.css';
import { PESTANA_INICIAL_MEMBRETES } from './parametros/parametrosMembretes';
import VistaChat from './funciones/VistaChat';
import VistaHistorial from './funciones/VistaHistorial';
import VistaPapelera from './funciones/VistaPapelera';

export default function ChatMemebretes() {
  const [pestanaActual, setPestanaActual] = useState(PESTANA_INICIAL_MEMBRETES);

  return (
    <div className="mb-app">
      <header className="mb-header">
        <div className="mb-marca">
          <h1>Generador de Membretes</h1>
        </div>
        <nav className="mb-nav" aria-label="Navegación de membretes">
          <button
            id="btn-generar"
            type="button"
            className={pestanaActual === 'generar' ? 'activo' : ''}
            onClick={() => setPestanaActual('generar')}
          >
            <Sparkles size={16} strokeWidth={2} />
            <span>1. Generar PDF</span>
          </button>
          <button
            id="btn-historial"
            type="button"
            className={pestanaActual === 'historial' ? 'activo' : ''}
            onClick={() => setPestanaActual('historial')}
          >
            <History size={16} strokeWidth={2} />
            <span>2. Historial de PDF</span>
          </button>
          <button
            id="btn-papelera"
            type="button"
            className={pestanaActual === 'papelera' ? 'activo' : ''}
            onClick={() => setPestanaActual('papelera')}
          >
            <Trash2 size={16} strokeWidth={2} />
            <span>3. Papelera / Recuperar</span>
          </button>
        </nav>
      </header>

      <main className="mb-main">
        <section className="mb-seccion" hidden={pestanaActual !== 'generar'}>
          <VistaChat activa={pestanaActual === 'generar'} />
        </section>
        {pestanaActual === 'historial' && (
          <section className="mb-seccion mb-scroll">
            <VistaHistorial />
          </section>
        )}
        {pestanaActual === 'papelera' && (
          <section className="mb-seccion mb-scroll">
            <VistaPapelera />
          </section>
        )}
      </main>
    </div>
  );
}
