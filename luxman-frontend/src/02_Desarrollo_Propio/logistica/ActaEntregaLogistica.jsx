/**
 * Orquestador principal del módulo de Acta de Entrega Logística.
 * Coordina el registro de recepción física de equipos con firma digital en <canvas>,
 * el cierre automático del proyecto como Entregado, la descarga PDF y el historial firmado.
 */
import { CheckCircle2, FileDown, RotateCcw } from "lucide-react";
import {
  REGLAS_VALIDACION_ACTA,
  TEXTOS_ACTA_LOGISTICA,
} from "./parametros/parametrosActaLogistica";
import { useActaEntregaLogistica } from "./funciones/useActaEntregaLogistica";
import { FormularioNuevaActa } from "./funciones/FormularioNuevaActa";
import {
  TablaHistorialActas,
  ModalComprobanteActa,
} from "./funciones/TablaHistorialYModalActa";

function ActaEntregaLogistica({
  idProyectoPreseleccionado,
  alConsumirPreseleccion,
  alIrAVentas,
}) {
  const {
    lienzoRef,
    ...vm
  } = useActaEntregaLogistica({
    idProyectoPreseleccionado,
    alConsumirPreseleccion,
  });

  return (
    <div className="p-3 p-md-4">
      <div
        className="mx-auto"
        style={{ maxWidth: REGLAS_VALIDACION_ACTA.anchoMaximoContenedor }}
      >
        {/* ===== ENCABEZADO ===== */}
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
          <div>
            <h3 className="fw-bold text-dark mb-1">
              {TEXTOS_ACTA_LOGISTICA.tituloModulo}
            </h3>
            <p className="text-secondary small mb-0">
              {TEXTOS_ACTA_LOGISTICA.subtituloModulo}
            </p>
          </div>
          <button
            type="button"
            onClick={vm.cargarDatos}
            disabled={vm.cargandoDatos}
            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
          >
            <RotateCcw size={14} />
            <span>Actualizar</span>
          </button>
        </div>

        {vm.actaRecienGuardada && (
          <div className="alert alert-success d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3 mb-4 shadow-sm">
            <div className="d-flex align-items-center gap-2 small">
              <CheckCircle2 size={18} className="flex-shrink-0" />
              <span>
                Acta <strong>{vm.actaRecienGuardada.codigo_folio}</strong> confirmada con
                firma digital y <strong>PDF descargado automáticamente</strong>. El proyecto{" "}
                <strong>{vm.actaRecienGuardada.folio_proyecto}</strong> quedó cerrado en{" "}
                <strong>Paso 5: Entregado</strong>.
              </span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                onClick={() => vm.descargarPdfActa(vm.actaRecienGuardada)}
                disabled={vm.idDescargandoPdf === vm.actaRecienGuardada.id_acta}
                className="btn btn-outline-success btn-sm py-0 px-2 d-inline-flex align-items-center gap-1"
              >
                <FileDown size={13} />
                <span>Descargar PDF</span>
              </button>
              {alIrAVentas && (
                <button
                  type="button"
                  onClick={alIrAVentas}
                  className="btn btn-success btn-sm py-0 px-2"
                >
                  Ver en Ventas y Proyectos
                </button>
              )}
              <button
                type="button"
                className="btn-close btn-sm"
                onClick={() => vm.setActaRecienGuardada(null)}
              />
            </div>
          </div>
        )}

        {/* ===== 1. FORMULARIO DE ACTA DE ENTREGA CON FIRMA EN CANVAS ===== */}
        <FormularioNuevaActa
          datosActa={vm.datosActa}
          actualizarCampoActa={vm.actualizarCampoActa}
          proyectosPendientes={vm.proyectosPendientes}
          proyectosPaso4={vm.proyectosPaso4}
          proyectosEnProceso={vm.proyectosEnProceso}
          proyectoSeleccionadoObj={vm.proyectoSeleccionadoObj}
          cargandoDatos={vm.cargandoDatos}
          alIrAVentas={alIrAVentas}
          lienzoRef={lienzoRef}
          hayFirma={vm.hayFirma}
          empezarFirma={vm.empezarFirma}
          dibujarFirma={vm.dibujarFirma}
          terminarFirma={vm.terminarFirma}
          limpiarFirma={vm.limpiarFirma}
          mensajeError={vm.mensajeError}
          setMensajeError={vm.setMensajeError}
          guardando={vm.guardando}
          puedeConfirmarActa={vm.puedeConfirmarActa}
          registrarActa={vm.registrarActa}
        />

        {/* ===== 2. HISTORIAL DE ACTAS FIRMADAS EN POSTGRESQL ===== */}
        <TablaHistorialActas
          cargandoDatos={vm.cargandoDatos}
          actas={vm.actas}
          idDescargandoPdf={vm.idDescargandoPdf}
          setActaVistaFirma={vm.setActaVistaFirma}
          descargarPdfActa={vm.descargarPdfActa}
        />

        <ModalComprobanteActa
          actaVistaFirma={vm.actaVistaFirma}
          setActaVistaFirma={vm.setActaVistaFirma}
          idDescargandoPdf={vm.idDescargandoPdf}
          descargarPdfActa={vm.descargarPdfActa}
        />
      </div>
    </div>
  );
}

export default ActaEntregaLogistica;
