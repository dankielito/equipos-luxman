/**
 * Componente orquestador del formulario público de solicitud de cotización y contacto.
 * Integra la columna informativa de atención al cliente, el estado de confirmación de envío
 * y los campos interactivos de captura conectados al endpoint de solicitudes de Luxman.
 */
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Clock } from 'lucide-react';
import '../pagina_principal/css/LandingPage.css';
import { TEXTOS_CONTACTO } from './parametros/parametrosContacto';
import { useFormularioContacto } from './funciones/useFormularioContacto';
import { CamposFormularioContacto } from './funciones/CamposFormularioContacto';

const MotionSection = motion.section;

function FormularioContacto() {
  const {
    datos,
    estado,
    mensajeError,
    manejarCambio,
    manejarEnvio,
    reiniciarFormulario,
  } = useFormularioContacto();

  return (
    <MotionSection
      id="solicitar-contacto"
      className="my-5 tarjeta-cristal overflow-hidden"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <div className="row g-0">
        <div className="col-lg-5 p-4 p-lg-5 d-flex flex-column justify-content-center">
          <span className="badge insignia-cristal align-self-start text-uppercase px-3 py-2 mb-3 rounded-pill">
            {TEXTOS_CONTACTO.insignia}
          </span>
          <h2 className="display-6 fw-bold text-dark mb-2">{TEXTOS_CONTACTO.titulo}</h2>
          <p className="text-secondary mb-4">{TEXTOS_CONTACTO.descripcion}</p>
          <div className="d-flex align-items-center gap-3 mb-3">
            <Clock size={22} strokeWidth={2} className="text-primary flex-shrink-0" />
            <span className="text-secondary">{TEXTOS_CONTACTO.avisoHorario}</span>
          </div>
          <div className="d-flex align-items-center gap-3">
            <ShieldCheck size={22} strokeWidth={2} className="text-primary flex-shrink-0" />
            <span className="text-secondary">{TEXTOS_CONTACTO.avisoPrivacidad}</span>
          </div>
        </div>

        <div className="col-lg-7 p-4 p-lg-5">
          {estado === 'exito' ? (
            <div className="alerta-cristal-exito p-4 text-center h-100 d-flex flex-column justify-content-center align-items-center gap-2">
              <CheckCircle2 size={44} strokeWidth={2} />
              <h4 className="fw-bold mb-1">{TEXTOS_CONTACTO.exitoTitulo}</h4>
              <p className="mb-3">{TEXTOS_CONTACTO.exitoMensaje}</p>
              <button
                type="button"
                className="btn btn-secundario-claro rounded-pill px-4"
                onClick={reiniciarFormulario}
              >
                {TEXTOS_CONTACTO.botonOtraSolicitud}
              </button>
            </div>
          ) : (
            <CamposFormularioContacto
              datos={datos}
              estado={estado}
              mensajeError={mensajeError}
              manejarCambio={manejarCambio}
              manejarEnvio={manejarEnvio}
            />
          )}
        </div>
      </div>
    </MotionSection>
  );
}

export default FormularioContacto;
