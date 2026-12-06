using System.Text.RegularExpressions;

namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Parámetros de negocio, etapas de taller, valores fiscales CFDI/SAT, límites de longitud,
    /// consulta SQL base y validación de folios para ProyectoVentaController y ProyectoVentaService.
    /// </summary>
    public static class ParametrosProyectoVenta
    {
        // Validación estricta del formato de folio público LUX-YYYY-NNN
        public const int LongitudFolioEstricto = 12;
        public const string PatronFolioEstricto = @"^LUX-\d{4}-\d{3}$";
        public const string PatronSufijoNumericoFolio = @"(\d+)\s*$";
        public const int AnioFolioPorDefecto = 2026;
        public const long IdBloqueoFolioGlobal = 772026L;

        public static readonly Regex RegexFolioEstricto = new(
            PatronFolioEstricto,
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.Compiled);

        // Catálogo oficial de etapas de fabricación en planta
        public static readonly string[] EtapasValidas =
        {
            "Cotizado",
            "Aprobado / Anticipo Recibido",
            "En Fabricación (Corte y Rolado)",
            "Soldadura y Pulido Sanitario",
            "Listo para Entrega",
            "Entregado"
        };

        // Tasas fiscales, valores CFDI/SAT predeterminados y prefijos de facturación
        public const decimal TasaIva = 0.16m;
        public const decimal PorcentajeAnticipoPorDefecto = 50m;
        public const string UsoCfdiPorDefecto = "I08 - Otra maquinaria y equipo";
        public const string RegimenFiscalPorDefecto = "601 - General de Ley Personas Morales";
        public const string MetodoPagoPue = "PUE";
        public const string MetodoPagoPpd = "PPD";
        public const string FormaPagoPorDefecto = "03 - Transferencia electrónica";
        public const string EstadoFacturacionPendiente = "PENDIENTE";
        public const string EstadoFacturacionAnticipo = "ANTICIPO_FACTURADO";
        public const string EstadoFacturacionTotal = "FACTURADO_TOTAL";
        public const string MimePdf = "application/pdf";
        public const string PrefijoArchivoFactura = "Factura_";
        public const string PrefijoFolioFacturaAnual = "FAC-";

        // Límites de longitud de campos comerciales y fiscales
        public const int MaxLongitudNombreProyecto = 200;
        public const int MaxLongitudRfc = 20;
        public const int MaxLongitudRazonSocial = 200;
        public const int MaxLongitudUsoCfdi = 120;
        public const int MaxLongitudRegimenFiscal = 140;
        public const int MaxLongitudFormaPago = 100;

        // Mensajes estándar de confirmación en operaciones de papelera
        public const string MensajeMovidoPapelera = "Proyecto movido a la papelera.";
        public const string MensajeEliminadoPermanente = "Proyecto eliminado permanentemente.";

        // Consulta SQL base de proyección completa de proyectos_venta con cliente y folio de cálculo
        public const string SelectBaseProyectos = @"
            SELECT pv.id_proyecto, pv.numero_folio, pv.id_cliente, cl.nombre_cliente,
                   pv.id_solicitud, pv.id_calculo,
                   pv.nombre_proyecto, pv.sector, pv.monto_cotizado,
                   pv.porcentaje_anticipo, pv.monto_anticipo,
                   pv.rfc_facturacion, pv.razon_social_facturacion,
                   pv.estado_venta, pv.etapa_fabricacion,
                   pv.fecha_compromiso_entrega, pv.fecha_creacion, pv.fecha_cierre, pv.eliminado,
                   (SELECT ct.numero_folio FROM calculos_tanques ct WHERE ct.id_calculo = pv.id_calculo LIMIT 1) AS folio_calculo,
                   pv.uso_cfdi, pv.regimen_fiscal, pv.metodo_pago, pv.forma_pago,
                   pv.subtotal_factura, pv.iva_factura, pv.total_factura,
                   pv.estado_facturacion, pv.folio_factura, pv.fecha_facturacion,
                   pv.folio,
                   COALESCE(pv.acta_entrega_generada, FALSE),
                   pv.fecha_acta_entrega,
                   pv.nombre_receptor_acta
            FROM proyectos_venta pv
            LEFT JOIN clientes cl ON cl.id_cliente = pv.id_cliente";
    }
}
