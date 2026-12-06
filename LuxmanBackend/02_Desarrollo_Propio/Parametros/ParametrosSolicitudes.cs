namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Parámetros, límites de tamaño/longitud, estados comerciales, consulta SQL base
    /// y acciones de bitácora utilizados por SolicitudContactoController y SolicitudContactoService.
    /// </summary>
    public static class ParametrosSolicitudes
    {
        // Encabezado HTTP de autenticación para sesiones administrativas y directivas
        public const string HeaderTokenAdmin = "X-Admin-Token";

        // Límites de tamaño de archivo PDF y cuerpo multipart/form-data en envío de correo
        public const long TamanoMaximoPdfBytes = 12L * 1024L * 1024L; // 12 MB
        public const long LimiteMultipartCorreoBytes = 15_728_640L;   // 15 MB
        public const string MimeMultipartFormulario = "multipart/form-data";

        // Firma binaria mágica de documentos PDF (%PDF)
        public const int LongitudMinimaCabeceraPdf = 5;
        public const byte PrefijoBinarioPdf0 = 0x25; // '%'
        public const byte PrefijoBinarioPdf1 = 0x50; // 'P'
        public const byte PrefijoBinarioPdf2 = 0x44; // 'D'
        public const byte PrefijoBinarioPdf3 = 0x46; // 'F'

        // Límites de longitud para envío de correo comercial al cliente
        public const int MaxLongitudAsuntoCorreo = 200;
        public const int MaxLongitudMensajeCorreo = 8000;

        // Límites de longitud y validación de campos públicos y directorio de clientes
        public const int MaxLongitudNombre = 150;
        public const int MaxLongitudContactoCliente = 200;
        public const int MaxLongitudCorreo = 150;
        public const int MaxLongitudTelefono = 30;
        public const int MinDigitosTelefono = 8;
        public const int MaxLongitudEmpresa = 150;
        public const int MaxLongitudTipoEquipo = 100;
        public const int MaxLongitudMensaje = 2000;

        // Expresiones regulares de validación y extracción de fecha compromiso ISO
        public const string PatronCorreoValido = @"^[^@\s]+@[^@\s]+\.[^@\s]+$";
        public const string PatronNoDigitos = @"\D";
        public const string PatronFechaIsoEnMensaje = @"\((20\d{2}-\d{2}-\d{2})\)";

        // Estados comerciales, valores predeterminados y anticipo sugerido
        public const string EstadoPendiente = "PENDIENTE";
        public const string EstadoAprobada = "APROBADA";
        public const string EstadoRechazada = "RECHAZADA";
        public const string SectorPorDefecto = "Otro";
        public const string ContactoPorDefecto = "Por definir";
        public const decimal PorcentajeAnticipoPorDefecto = 50m;

        // Claves de acciones registradas en bitácora de auditoría
        public const string AccionAprobacionSolicitud = "APROBACION_SOLICITUD";
        public const string AccionRechazoSolicitud = "RECHAZO_SOLICITUD";
        public const string AccionEnvioCotizacion = "ENVIO_COTIZACION";

        // Consulta SQL base de solicitudes de contacto vinculadas con su proyecto activo más reciente
        public const string SelectBaseSolicitudes = @"
            SELECT sc.id_solicitud, sc.nombre, sc.empresa, sc.correo, sc.telefono,
                   sc.sector, sc.tipo_equipo, sc.mensaje, sc.atendida, sc.fecha_creacion,
                   COALESCE(NULLIF(TRIM(sc.estado_solicitud), ''),
                            CASE WHEN COALESCE(atendida, FALSE) THEN 'APROBADA' ELSE 'PENDIENTE' END) AS estado_norm,
                   pv.id_proyecto, pv.numero_folio, pv.fecha_creacion AS fecha_proy,
                   sc.folio, pv.folio AS folio_proy_exacto,
                   COALESCE(sc.correo_cotizacion_enviado, FALSE),
                   sc.fecha_correo_cotizacion,
                   sc.id_pdf_cotizacion,
                   COALESCE(sc.eliminada, FALSE),
                   sc.fecha_eliminacion
            FROM solicitudes_contacto sc
            LEFT JOIN LATERAL (
                SELECT p.id_proyecto, p.numero_folio, p.fecha_creacion, p.folio
                FROM proyectos_venta p
                WHERE p.id_solicitud = sc.id_solicitud
                  AND NOT COALESCE(p.eliminado, FALSE)
                ORDER BY p.id_proyecto DESC
                LIMIT 1
            ) pv ON TRUE";
    }
}
