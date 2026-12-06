using System;
using System.Collections.Generic;
using Microsoft.Extensions.Configuration;
using Npgsql;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Inicializa y migra de forma idempotente el catálogo de 10 clientes industriales y el
    /// histórico comercial 2025-2026 (1 proyecto activo en taller + 16 entregados con acta).
    /// </summary>
    public partial class HistoricoComercialSeeder
    {
        private readonly string cadenaConexion;

        public const string PrefijoGarabatoHistorico = ParametrosSeeder.PrefijoGarabatoHistorico;

        private record SemillaProyecto(
            int Folio,
            string ClienteClave,
            string NombreProyecto,
            string Sector,
            decimal MontoCotizado,
            string EstadoVenta,
            string EtapaFabricacion,
            decimal PorcentajeAnticipo,
            string FechaCreacion,
            string? FechaCierre,
            string? FechaCompromiso,
            string EstadoFacturacion = "PENDIENTE",
            string? FolioFactura = null,
            string? MetodoPago = null,
            string? FechaFacturacion = null,
            string? ReceptorActa = null,
            string? PuestoActa = null,
            string? ObservacionesActa = null
        );

        public HistoricoComercialSeeder(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        public void SembrarSiVacio()
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();

            ActaEntregaService.AsegurarTabla(conexion);
            LimpiarGarabatoActasHistoricas(conexion);

            long totalExistentes;
            long registros2024;
            using (var cmdEstado = new NpgsqlCommand(@"
                SELECT
                    COUNT(*),
                    COUNT(*) FILTER (WHERE EXTRACT(YEAR FROM fecha_creacion) < 2025)
                FROM proyectos_venta;", conexion))
            {
                using var lector = cmdEstado.ExecuteReader();
                lector.Read();
                totalExistentes = lector.GetInt64(0);
                registros2024 = lector.GetInt64(1);
            }

            if (totalExistentes > 0 && registros2024 == 0)
            {
                MigrarCuatroActivosAUnoSiAplica(conexion);
                return;
            }

            using var transaccion = conexion.BeginTransaction();

            if (registros2024 > 0)
            {
                LimpiarSemilla2024(conexion, transaccion);
            }

            var idsPorCliente = SembrarClientesIniciales(conexion, transaccion);
            InsertarHistoricoProyectosYActas(conexion, transaccion, idsPorCliente);

            transaccion.Commit();
        }

        private static Dictionary<string, (int Id, string Rfc)> SembrarClientesIniciales(
            NpgsqlConnection conexion,
            NpgsqlTransaction transaccion)
        {
            using (var normLacteos = new NpgsqlCommand(@"
                UPDATE clientes
                SET nombre_cliente = 'Lácteos del Norte SA de CV'
                WHERE LOWER(TRIM(nombre_cliente)) = 'lacteos del norte sa de cv';", conexion, transaccion))
            {
                normLacteos.ExecuteNonQuery();
            }

            var idsPorCliente = new Dictionary<string, (int Id, string Rfc)>(StringComparer.OrdinalIgnoreCase);

            foreach (var cl in ParametrosSeeder.CatalogoClientes)
            {
                int? idExistente = null;
                using (var cmdBuscar = new NpgsqlCommand(@"
                    SELECT id_cliente FROM clientes
                    WHERE LOWER(TRIM(nombre_cliente)) = LOWER(@nombre)
                    LIMIT 1;", conexion, transaccion))
                {
                    cmdBuscar.Parameters.AddWithValue("nombre", cl.Nombre);
                    object? res = cmdBuscar.ExecuteScalar();
                    if (res != null) idExistente = Convert.ToInt32(res);
                }

                if (idExistente.HasValue)
                {
                    using var cmdActualizar = new NpgsqlCommand(@"
                        UPDATE clientes
                        SET sector = @sector,
                            rfc_cliente = COALESCE(NULLIF(rfc_cliente, ''), @rfc),
                            telefono = COALESCE(NULLIF(telefono, ''), @telefono),
                            correo = COALESCE(NULLIF(correo, ''), @correo),
                            fecha_alta = CASE WHEN EXTRACT(YEAR FROM fecha_alta) < 2025 THEN TIMESTAMP '2025-01-08 09:00:00' ELSE fecha_alta END
                        WHERE id_cliente = @id;", conexion, transaccion);
                    cmdActualizar.Parameters.AddWithValue("id", idExistente.Value);
                    cmdActualizar.Parameters.AddWithValue("sector", cl.Sector);
                    cmdActualizar.Parameters.AddWithValue("rfc", cl.Rfc);
                    cmdActualizar.Parameters.AddWithValue("telefono", cl.Telefono);
                    cmdActualizar.Parameters.AddWithValue("correo", cl.Correo);
                    cmdActualizar.ExecuteNonQuery();

                    idsPorCliente[cl.Nombre] = (idExistente.Value, cl.Rfc);
                }
                else
                {
                    string contactoInicial = cl.Nombre.Contains("Cosméticos Naturales", StringComparison.OrdinalIgnoreCase)
                        ? "Ing. Minerva Hernández"
                        : "Por definir";

                    using var cmdInsertar = new NpgsqlCommand(@"
                        INSERT INTO clientes (nombre_cliente, nombre_contacto, sector, rfc_cliente, telefono, correo, tiene_descuento, fecha_alta)
                        VALUES (@nombre, @nombre_contacto, @sector, @rfc, @telefono, @correo, @descuento, '2025-01-08 09:00:00')
                        RETURNING id_cliente;", conexion, transaccion);
                    cmdInsertar.Parameters.AddWithValue("nombre", cl.Nombre);
                    cmdInsertar.Parameters.AddWithValue("nombre_contacto", contactoInicial);
                    cmdInsertar.Parameters.AddWithValue("sector", cl.Sector);
                    cmdInsertar.Parameters.AddWithValue("rfc", cl.Rfc);
                    cmdInsertar.Parameters.AddWithValue("telefono", cl.Telefono);
                    cmdInsertar.Parameters.AddWithValue("correo", cl.Correo);
                    cmdInsertar.Parameters.AddWithValue("descuento", cl.Descuento);

                    int nuevoId = (int)cmdInsertar.ExecuteScalar()!;
                    idsPorCliente[cl.Nombre] = (nuevoId, cl.Rfc);
                }
            }

            return idsPorCliente;
        }
    }
}
