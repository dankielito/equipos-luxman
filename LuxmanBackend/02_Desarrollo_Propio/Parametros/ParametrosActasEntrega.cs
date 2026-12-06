namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Prefijos de folio ACT-YYYY-NNN, límites de validación de firma digital y receptor,
    /// y consulta SQL base utilizados por ActaEntregaService.
    /// </summary>
    public static class ParametrosActasEntrega
    {
        // Formato y año de respaldo para folios de actas de entrega logística
        public const string PrefijoFolioActa = "ACT-";
        public const int AnioFolioPorDefecto = 2026;

        // Reglas de validación de firma digital en Base64 y datos de quien recibe
        public const string PrefijoDataUrlImagen = "data:image/";
        public const int LongitudMinimaFirmaBase64 = 80;
        public const int MaxLongitudNombreReceptor = 150;
        public const int MaxLongitudPuestoReceptor = 120;

        // Estados de negocio sincronizados con proyectos_venta
        public const string EstadoProyectoElegible = "APROBADO";
        public const string EtapaProyectoEntregado = "Entregado";

        // Consulta SQL base de actas de entrega vinculadas con proyecto y cliente
        public const string SelectBaseActasEntrega = @"
            SELECT ae.id_acta, ae.numero_folio, ae.id_proyecto,
                   pv.numero_folio AS num_folio_proy, pv.fecha_creacion AS fecha_proy,
                   pv.nombre_proyecto,
                   COALESCE(cl.nombre_cliente, pv.razon_social_facturacion, 'Sin cliente asignado') AS nombre_cliente,
                   ae.nombre_receptor, ae.puesto_receptor, ae.observaciones,
                   ae.firma_base64, ae.fecha_entrega, ae.eliminado,
                   pv.folio AS codigo_folio_proy,
                   COALESCE(ae.eliminada, ae.eliminado, FALSE) AS eliminada,
                   ae.fecha_eliminacion
            FROM actas_entrega ae
            LEFT JOIN proyectos_venta pv ON pv.id_proyecto = ae.id_proyecto
            LEFT JOIN clientes cl ON cl.id_cliente = pv.id_cliente";
    }
}
