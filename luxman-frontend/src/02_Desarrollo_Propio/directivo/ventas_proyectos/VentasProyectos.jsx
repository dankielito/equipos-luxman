/**
 * Orquestador principal de Ventas y Proyectos (/directivo).
 * Coordina el alta de cotizaciones/proyectos, filtrado en tiempo real, seguimiento
 * de fabricación en 5 etapas, cierre comercial con anticipo y facturación CFDI 4.0.
 */
import { AlertTriangle, Loader2 } from "lucide-react";
import { useGestionVentasProyectos } from "./funciones/useGestionVentasProyectos";
import FormularioNuevoProyecto from "./funciones/FormularioNuevoProyecto";
import FiltrosYBarraBusquedaProyectos from "./funciones/FiltrosYBarraBusquedaProyectos";
import TarjetaProyectoVenta from "./funciones/TarjetaProyectoVenta";
import ModalCerrarVenta from "./funciones/ModalCerrarVenta";
import ModalFacturacion from "./funciones/ModalFacturacion";

function VentasProyectos({ borradorInicial, alConsumirBorrador, alIrAActaEntrega }) {
  const vm = useGestionVentasProyectos({ borradorInicial, alConsumirBorrador });

  return (
    <div className="p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h3 className="fw-bold text-dark mb-1">Ventas y Proyectos</h3>
          <p className="text-secondary small mb-0">
            Gestión de cotizaciones comerciales, cierre de venta con anticipo, facturación con IVA (16%) y seguimiento en 5 etapas.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={() => {
              vm.setMostrarFormularioNuevo((v) => !v);
              vm.setError("");
            }}
            className="btn btn-primary fw-semibold"
          >
            {vm.mostrarFormularioNuevo ? "Cerrar formulario" : "+ Nuevo Proyecto / Cotización"}
          </button>
          <button
            type="button"
            onClick={vm.cargarTodo}
            disabled={vm.cargando}
            className="btn btn-outline-secondary"
          >
            Actualizar
          </button>
        </div>
      </div>

      {vm.aviso && (
        <div className="alert alert-success py-2 small d-flex justify-content-between align-items-center">
          <span>{vm.aviso}</span>
          <button
            type="button"
            className="btn-close btn-sm"
            aria-label="Cerrar aviso"
            onClick={() => vm.setAviso("")}
          />
        </div>
      )}

      {vm.error && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
          <AlertTriangle size={17} />
          <span>{vm.error}</span>
        </div>
      )}

      {vm.mostrarFormularioNuevo && (
        <FormularioNuevoProyecto
          clientes={vm.clientes}
          calculos={vm.calculos}
          formProyecto={vm.formProyecto}
          setFormProyecto={vm.setFormProyecto}
          calculoSeleccionadoObj={vm.calculoSeleccionadoObj}
          guardandoNuevo={vm.guardandoNuevo}
          manejarSeleccionCliente={vm.manejarSeleccionCliente}
          manejarSeleccionCalculo={vm.manejarSeleccionCalculo}
          manejarCrearProyecto={vm.manejarCrearProyecto}
          alCerrarFormulario={() => vm.setMostrarFormularioNuevo(false)}
        />
      )}

      <FiltrosYBarraBusquedaProyectos
        pestanaVista={vm.pestanaVista}
        setPestanaVista={vm.setPestanaVista}
        totalActivos={vm.proyectos.length}
        totalPapelera={vm.papelera.length}
        filtroEstado={vm.filtroEstado}
        setFiltroEstado={vm.setFiltroEstado}
        busquedaTexto={vm.busquedaTexto}
        setBusquedaTexto={vm.setBusquedaTexto}
        modoFechaFiltro={vm.modoFechaFiltro}
        setModoFechaFiltro={vm.setModoFechaFiltro}
        fechaFiltro={vm.fechaFiltro}
        setFechaFiltro={vm.setFechaFiltro}
        hayFiltrosBusquedaActivos={vm.hayFiltrosBusquedaActivos}
        limpiarFiltrosBusqueda={vm.limpiarFiltrosBusqueda}
        totalFiltrados={vm.proyectosFiltrados.length}
      />

      {vm.cargando ? (
        <div className="card shadow-sm p-5 text-center text-secondary">
          <div>
            <Loader2 size={24} className="mb-spinner me-2" />
            Cargando proyectos de venta...
          </div>
        </div>
      ) : vm.proyectosFiltrados.length === 0 ? (
        <div className="card shadow-sm p-5 text-center text-secondary">
          <div>
            {vm.hayFiltrosBusquedaActivos
              ? "No se encontraron proyectos que coincidan con la búsqueda o fecha seleccionada."
              : vm.pestanaVista === "activos"
              ? "No hay proyectos registrados en esta vista."
              : "La papelera de proyectos está vacía."}
          </div>
          {vm.hayFiltrosBusquedaActivos && (
            <div className="mt-2">
              <button
                type="button"
                onClick={vm.limpiarFiltrosBusqueda}
                className="btn btn-outline-secondary btn-sm"
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {vm.proyectosFiltrados.map((p) => (
            <TarjetaProyectoVenta
              key={p.id_proyecto}
              proyecto={p}
              pestanaVista={vm.pestanaVista}
              idDescargandoFactura={vm.idDescargandoFactura}
              abrirModalCerrarVenta={vm.abrirModalCerrarVenta}
              abrirModalFacturacion={vm.abrirModalFacturacion}
              descargarFacturaPdf={vm.descargarFacturaPdf}
              rechazarProyecto={vm.rechazarProyecto}
              cambiarEtapaFabricacion={vm.cambiarEtapaFabricacion}
              moverProyectoAPapelera={vm.moverProyectoAPapelera}
              restaurarProyecto={vm.restaurarProyecto}
              eliminarProyectoDefinitivo={vm.eliminarProyectoDefinitivo}
              alIrAActaEntrega={alIrAActaEntrega}
            />
          ))}
        </div>
      )}

      <ModalCerrarVenta
        proyectoEnCierre={vm.proyectoEnCierre}
        setProyectoEnCierre={vm.setProyectoEnCierre}
        formCierre={vm.formCierre}
        setFormCierre={vm.setFormCierre}
        montoAnticipoCalculadoModal={vm.montoAnticipoCalculadoModal}
        procesandoCierre={vm.procesandoCierre}
        errorModalCierre={vm.errorModalCierre}
        ejecutarAprobacionVenta={vm.ejecutarAprobacionVenta}
      />

      <ModalFacturacion
        proyectoEnFacturacion={vm.proyectoEnFacturacion}
        setProyectoEnFacturacion={vm.setProyectoEnFacturacion}
        formFactura={vm.formFactura}
        setFormFactura={vm.setFormFactura}
        desgloseFacturaModal={vm.desgloseFacturaModal}
        procesandoFactura={vm.procesandoFactura}
        idDescargandoFactura={vm.idDescargandoFactura}
        errorModalFactura={vm.errorModalFactura}
        ejecutarFacturacion={vm.ejecutarFacturacion}
        descargarFacturaPdf={vm.descargarFacturaPdf}
      />
    </div>
  );
}

export default VentasProyectos;
