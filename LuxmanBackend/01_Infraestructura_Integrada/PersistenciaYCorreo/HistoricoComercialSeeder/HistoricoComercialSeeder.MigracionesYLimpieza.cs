using System;
using System.Collections.Generic;
using System.Globalization;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Migración automática de los 4 proyectos activos anteriores a 1 único activo en taller (entrega 2026-12-28).
    /// </summary>
    public partial class HistoricoComercialSeeder
    {
        private static void MigrarCuatroActivosAUnoSiAplica(NpgsqlConnection conexion)
        {
            long pendientesDeMigrar;
            using (var cmdCheck = new NpgsqlCommand(@"
                SELECT COUNT(*)
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE)
                  AND estado_venta = 'APROBADO'
                  AND etapa_fabricacion <> 'Entregado'
                  AND nombre_proyecto IN (
                      'Tanque Enchaquetado Pasteurizador 1,200 L Fondo Cónico',
                      'Reactor Sanitario 500 L Fondo Toriesférico AISI 316L',
                      'Reactor de Resinas 1,500 L Acero Inoxidable 316L'
                  );", conexion))
            {
                pendientesDeMigrar = Convert.ToInt64(cmdCheck.ExecuteScalar());
            }

            if (pendientesDeMigrar == 0)
                return;

            using var transaccion = conexion.BeginTransaction();

            var foliosActaOcupados = new List<int>();
            using (var cmdFoliosActa = new NpgsqlCommand(@"
                SELECT DISTINCT numero_folio
                FROM actas_entrega
                WHERE NOT COALESCE(eliminado, FALSE) AND numero_folio > 0
                ORDER BY numero_folio ASC;", conexion, transaccion))
            {
                using var r = cmdFoliosActa.ExecuteReader();
                while (r.Read()) foliosActaOcupados.Add(r.GetInt32(0));
            }

            var foliosFacturaOcupados = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            using (var cmdFoliosFac = new NpgsqlCommand(@"
                SELECT folio_factura
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE) AND folio_factura IS NOT NULL;", conexion, transaccion))
            {
                using var r = cmdFoliosFac.ExecuteReader();
                while (r.Read()) foliosFacturaOcupados.Add(r.GetString(0));
            }

            foreach (var aj in ParametrosSeeder.EntregasPorCerrar2026)
            {
                int? idProy = null;
                decimal montoCotizado = 0m;
                string? folioFacActual = null;

                using (var cmdBuscar = new NpgsqlCommand(@"
                    SELECT id_proyecto, monto_cotizado, folio_factura
                    FROM proyectos_venta
                    WHERE NOT COALESCE(eliminado, FALSE)
                      AND estado_venta = 'APROBADO'
                      AND nombre_proyecto = @nombre
                    ORDER BY id_proyecto ASC
                    LIMIT 1;", conexion, transaccion))
                {
                    cmdBuscar.Parameters.AddWithValue("nombre", aj.NombreProyecto);
                    using var r = cmdBuscar.ExecuteReader();
                    if (r.Read())
                    {
                        idProy = r.GetInt32(0);
                        montoCotizado = r.IsDBNull(1) ? 0m : r.GetDecimal(1);
                        folioFacActual = r.IsDBNull(2) ? null : r.GetString(2);
                    }
                }

                if (!idProy.HasValue) continue;

                string folioFacFinal = !string.IsNullOrWhiteSpace(folioFacActual)
                    ? folioFacActual
                    : AsignarFolioFactura2026(aj.FolioFacturaPreferido, foliosFacturaOcupados);
                foliosFacturaOcupados.Add(folioFacFinal);

                decimal subtotal = Math.Round(montoCotizado, 2);
                decimal iva = Math.Round(subtotal * ParametrosSeeder.TasaIva, 2);
                decimal total = Math.Round(subtotal + iva, 2);

                DateTime fechaCreacion = DateTime.Parse(aj.FechaCreacion, CultureInfo.InvariantCulture);
                DateTime fechaCierre = DateTime.Parse(aj.FechaCierre, CultureInfo.InvariantCulture);
                DateTime fechaEntregaDate = DateTime.Parse(aj.FechaEntrega, CultureInfo.InvariantCulture).Date;
                DateTime fechaFacturacion = fechaEntregaDate.AddHours(14).AddMinutes(15);
                DateTime fechaActa = fechaEntregaDate.AddHours(13).AddMinutes(30);

                using (var cmdUpd = new NpgsqlCommand(@"
                    UPDATE proyectos_venta
                    SET etapa_fabricacion = 'Entregado',
                        fecha_creacion = @fecha_creacion,
                        fecha_cierre = @fecha_cierre,
                        fecha_compromiso_entrega = @fecha_entrega,
                        uso_cfdi = COALESCE(NULLIF(uso_cfdi, ''), 'I08 - Otra maquinaria y equipo'),
                        regimen_fiscal = COALESCE(NULLIF(regimen_fiscal, ''), '601 - General de Ley Personas Morales'),
                        metodo_pago = 'PUE',
                        forma_pago = COALESCE(NULLIF(forma_pago, ''), '03 - Transferencia electrónica'),
                        subtotal_factura = @subtotal,
                        iva_factura = @iva,
                        total_factura = @total,
                        estado_facturacion = 'FACTURADO_TOTAL',
                        folio_factura = @folio_factura,
                        fecha_facturacion = @fecha_facturacion
                    WHERE id_proyecto = @id_proyecto;", conexion, transaccion))
                {
                    cmdUpd.Parameters.AddWithValue("id_proyecto", idProy.Value);
                    cmdUpd.Parameters.AddWithValue("fecha_creacion", fechaCreacion);
                    cmdUpd.Parameters.AddWithValue("fecha_cierre", fechaCierre);

                    var pFechaEnt = cmdUpd.Parameters.AddWithValue("fecha_entrega", fechaEntregaDate);
                    pFechaEnt.NpgsqlDbType = NpgsqlDbType.Date;

                    cmdUpd.Parameters.AddWithValue("subtotal", subtotal);
                    cmdUpd.Parameters.AddWithValue("iva", iva);
                    cmdUpd.Parameters.AddWithValue("total", total);
                    cmdUpd.Parameters.AddWithValue("folio_factura", folioFacFinal);
                    cmdUpd.Parameters.AddWithValue("fecha_facturacion", fechaFacturacion);
                    cmdUpd.ExecuteNonQuery();
                }

                bool tieneActa;
                using (var cmdExisteActa = new NpgsqlCommand(
                    "SELECT 1 FROM actas_entrega WHERE id_proyecto = @id_proyecto AND NOT COALESCE(eliminado, FALSE) LIMIT 1;",
                    conexion, transaccion))
                {
                    cmdExisteActa.Parameters.AddWithValue("id_proyecto", idProy.Value);
                    tieneActa = cmdExisteActa.ExecuteScalar() != null;
                }

                if (!tieneActa)
                {
                    int nuevoFolioActa = CalculoTanqueService.CalcularMenorEnteroDisponible(foliosActaOcupados);
                    foliosActaOcupados.Add(nuevoFolioActa);

                    using var cmdInsActa = new NpgsqlCommand(@"
                        INSERT INTO actas_entrega (
                            numero_folio, id_proyecto, nombre_receptor, puesto_receptor,
                            observaciones, firma_base64, fecha_entrega, eliminado
                        )
                        VALUES (
                            @numero_folio, @id_proyecto, @receptor, @puesto,
                            @obs, @firma, @fecha_entrega, FALSE
                        );", conexion, transaccion);
                    cmdInsActa.Parameters.AddWithValue("numero_folio", nuevoFolioActa);
                    cmdInsActa.Parameters.AddWithValue("id_proyecto", idProy.Value);
                    cmdInsActa.Parameters.AddWithValue("receptor", aj.ReceptorActa);
                    cmdInsActa.Parameters.AddWithValue("puesto", aj.PuestoActa);
                    cmdInsActa.Parameters.AddWithValue("obs", aj.ObservacionesActa);
                    cmdInsActa.Parameters.AddWithValue("firma", ParametrosSeeder.FirmaHistoricaBase64);
                    cmdInsActa.Parameters.AddWithValue("fecha_entrega", fechaActa);
                    cmdInsActa.ExecuteNonQuery();
                }
            }

            using (var cmdUnicoActivo = new NpgsqlCommand(@"
                UPDATE proyectos_venta
                SET etapa_fabricacion = 'Soldadura y Pulido Sanitario',
                    sector = 'Cosmética',
                    monto_cotizado = CASE WHEN monto_cotizado < 80000 OR monto_cotizado > 160000 THEN 138000.00 ELSE monto_cotizado END,
                    fecha_compromiso_entrega = DATE '2026-12-28'
                WHERE NOT COALESCE(eliminado, FALSE)
                  AND estado_venta = 'APROBADO'
                  AND etapa_fabricacion <> 'Entregado'
                  AND nombre_proyecto = 'Tanque de Formulaciones Cosméticas 1,000 L con Agitación';", conexion, transaccion))
            {
                cmdUnicoActivo.ExecuteNonQuery();
            }

            transaccion.Commit();
        }
    }
}
