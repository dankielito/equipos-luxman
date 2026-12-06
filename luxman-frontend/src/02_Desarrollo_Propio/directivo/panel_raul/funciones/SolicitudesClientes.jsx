// Submódulo Solicitudes Clientes: bandeja de prospectos recibidos desde la Landing Page y sus 4 modales.
import { AlertTriangle, CheckCircle2, Mail, Trash2 } from 'lucide-react';
import { useSolicitudesClientes } from './useSolicitudesClientes';
import TablaSolicitudesClientes from './TablaSolicitudesClientes';
import ModalRedactarCorreoSolicitud from './ModalRedactarCorreoSolicitud';
import ModalAprobarSolicitud from './ModalAprobarSolicitud';
import ModalRechazarSolicitud from './ModalRechazarSolicitud';
import ModalEliminarSolicitudPapelera from './ModalEliminarSolicitudPapelera';

export default function SolicitudesClientes({ alSesionExpirada }) {
  const vm = useSolicitudesClientes({ alSesionExpirada });

  return (
    <div className="p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h3 className="fw-bold mb-1">Solicitudes Clientes</h3>
          <p className="text-secondary mb-0">
            Prospectos reales recibidos desde la landing page.{' '}
            <strong>{vm.conteoPendientes}</strong> pendiente{vm.conteoPendientes === 1 ? '' : 's'}.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => {
            vm.setCargando(true);
            vm.setIdsFijadasEnVista([]);
            vm.cargar();
          }}
        >
          Actualizar
        </button>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="btn-group flex-wrap" role="group" aria-label="Filtro de solicitudes">
          {[
            ['pendientes', `Pendientes (${vm.conteoPendientes})`],
            ['aprobadas', `Aprobadas (${vm.conteoAprobadas})`],
            ['rechazadas', `Rechazadas (${vm.conteoRechazadas})`],
            ['todas', `Todas (${vm.solicitudes.length})`],
          ].map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              className={`btn btn-sm ${vm.filtro === valor ? 'btn-dark' : 'btn-outline-dark'}`}
              onClick={() => vm.cambiarFiltro(valor)}
            >
              {texto}
            </button>
          ))}
          <button
            type="button"
            className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
              vm.filtro === 'papelera' ? 'btn-danger' : 'btn-outline-danger'
            }`}
            onClick={() => vm.cambiarFiltro('papelera')}
          >
            <Trash2 size={14} />
            <span>Papelera ({vm.papeleraSolicitudes.length})</span>
          </button>
        </div>

        {vm.filtro === 'papelera' && vm.papeleraSolicitudes.length > 0 && (
          <button
            type="button"
            onClick={() => vm.setModalEliminarSolicitud({ modo: 'vaciar' })}
            className="btn btn-danger btn-sm fw-semibold d-inline-flex align-items-center gap-1"
          >
            <Trash2 size={14} />
            <span>Vaciar papelera</span>
          </button>
        )}
      </div>

      {vm.avisoExito && (
        <div className="alert alert-success py-2 px-3 small d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex align-items-center gap-2">
            <CheckCircle2 size={17} className="flex-shrink-0" />
            <span>{vm.avisoExito.texto}</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            {vm.avisoExito.solicitud && vm.avisoExito.folio && (
              <button
                type="button"
                onClick={() =>
                  vm.abrirModalRedactarCorreo(vm.avisoExito.solicitud, {
                    precargarFolio: true,
                    folio: vm.avisoExito.folio,
                  })
                }
                className="btn btn-dark btn-sm fw-semibold d-inline-flex align-items-center gap-1"
              >
                <Mail size={14} />
                <span>Redactar correo con folio {vm.avisoExito.folio}</span>
              </button>
            )}
            {vm.avisoExito.solicitud && vm.avisoExito.esRechazo && (
              <button
                type="button"
                onClick={() =>
                  vm.abrirModalRedactarCorreo(vm.avisoExito.solicitud, {
                    motivoRechazo: true,
                  })
                }
                className="btn btn-outline-dark btn-sm fw-semibold d-inline-flex align-items-center gap-1"
              >
                <Mail size={14} />
                <span>Explicar motivo por correo</span>
              </button>
            )}
            <button
              type="button"
              className="btn-close btn-sm"
              onClick={() => vm.setAvisoExito(null)}
            />
          </div>
        </div>
      )}

      {vm.error && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
          <AlertTriangle size={16} className="flex-shrink-0" />
          <span>{vm.error}</span>
        </div>
      )}

      <TablaSolicitudesClientes
        cargando={vm.cargando}
        visibles={vm.visibles}
        filtro={vm.filtro}
        procesandoIdPapelera={vm.procesandoIdPapelera}
        abrirModalRedactarCorreo={vm.abrirModalRedactarCorreo}
        abrirModalAprobacion={vm.abrirModalAprobacion}
        setSolicitudARechazar={vm.setSolicitudARechazar}
        enviarSolicitudAPapelera={vm.enviarSolicitudAPapelera}
        restaurarSolicitudDePapelera={vm.restaurarSolicitudDePapelera}
        setModalEliminarSolicitud={vm.setModalEliminarSolicitud}
      />

      <ModalRedactarCorreoSolicitud
        modalCorreo={vm.modalCorreo}
        setModalCorreo={vm.setModalCorreo}
        pestanaModalCorreo={vm.pestanaModalCorreo}
        setPestanaModalCorreo={vm.setPestanaModalCorreo}
        modoAdjuntoPdf={vm.modoAdjuntoPdf}
        setModoAdjuntoPdf={vm.setModoAdjuntoPdf}
        historialMemebretes={vm.historialMemebretes}
        memebretesFiltrados={vm.memebretesFiltrados}
        cargandoMemebretes={vm.cargandoMemebretes}
        busquedaMembrete={vm.busquedaMembrete}
        setBusquedaMembrete={vm.setBusquedaMembrete}
        idMembreteSeleccionado={vm.idMembreteSeleccionado}
        setIdMembreteSeleccionado={vm.setIdMembreteSeleccionado}
        archivoPdfSubido={vm.archivoPdfSubido}
        manejarSeleccionArchivoPdf={vm.manejarSeleccionArchivoPdf}
        pdfAdjuntoListo={vm.pdfAdjuntoListo}
        formularioCorreoListo={vm.formularioCorreoListo}
        previsualizarPdfAdjunto={vm.previsualizarPdfAdjunto}
        enviandoCorreo={vm.enviandoCorreo}
        errorModalCorreo={vm.errorModalCorreo}
        setErrorModalCorreo={vm.setErrorModalCorreo}
        cerrarModalRedactarCorreo={vm.cerrarModalRedactarCorreo}
        enviarCorreoSmtp={vm.enviarCorreoSmtp}
      />

      <ModalAprobarSolicitud
        modalAprobar={vm.modalAprobar}
        setModalAprobar={vm.setModalAprobar}
        procesandoAprobacion={vm.procesandoAprobacion}
        errorModalAprobar={vm.errorModalAprobar}
        confirmarAprobacionSolicitud={vm.confirmarAprobacionSolicitud}
      />

      <ModalRechazarSolicitud
        solicitudARechazar={vm.solicitudARechazar}
        setSolicitudARechazar={vm.setSolicitudARechazar}
        procesandoRechazo={vm.procesandoRechazo}
        confirmarRechazoSolicitud={vm.confirmarRechazoSolicitud}
      />

      <ModalEliminarSolicitudPapelera
        modalEliminarSolicitud={vm.modalEliminarSolicitud}
        setModalEliminarSolicitud={vm.setModalEliminarSolicitud}
        totalPapelera={vm.papeleraSolicitudes.length}
        eliminandoSolicitudDefinitivo={vm.eliminandoSolicitudDefinitivo}
        confirmarEliminacionDefinitivaSolicitud={vm.confirmarEliminacionDefinitivaSolicitud}
      />
    </div>
  );
}
