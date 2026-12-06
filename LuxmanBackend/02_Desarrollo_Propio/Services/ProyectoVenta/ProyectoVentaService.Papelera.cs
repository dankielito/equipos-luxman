using System;
using Npgsql;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Operaciones de papelera de reciclaje, restauración con validación de folio libre y borrado físico.
    /// </summary>
    public partial class ProyectoVentaService
    {
        public bool MoverAPapelera(int id_proyecto)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(@"
                UPDATE proyectos_venta
                SET eliminado = TRUE
                WHERE id_proyecto = @id_proyecto AND NOT COALESCE(eliminado, FALSE);", conexion);
            cmd.Parameters.AddWithValue("id_proyecto", id_proyecto);
            return cmd.ExecuteNonQuery() > 0;
        }

        public ProyectoVenta? Restaurar(int id_proyecto)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using (var transaccion = conexion.BeginTransaction())
            {
                int folioActual;
                using (var cmdLeer = new NpgsqlCommand(@"
                    SELECT COALESCE(numero_folio, 0)
                    FROM proyectos_venta
                    WHERE id_proyecto = @id_proyecto AND COALESCE(eliminado, FALSE) = TRUE;", conexion, transaccion))
                {
                    cmdLeer.Parameters.AddWithValue("id_proyecto", id_proyecto);
                    object? res = cmdLeer.ExecuteScalar();
                    if (res == null) return null;
                    folioActual = Convert.ToInt32(res);
                }

                bool ocupado = folioActual <= 0;
                if (!ocupado)
                {
                    using var cmdOcupado = new NpgsqlCommand(@"
                        SELECT 1 FROM proyectos_venta
                        WHERE NOT COALESCE(eliminado, FALSE)
                          AND numero_folio = @folio
                          AND id_proyecto <> @id_proyecto
                        LIMIT 1;", conexion, transaccion);
                    cmdOcupado.Parameters.AddWithValue("folio", folioActual);
                    cmdOcupado.Parameters.AddWithValue("id_proyecto", id_proyecto);
                    ocupado = cmdOcupado.ExecuteScalar() != null;
                }

                int folioFinal = ocupado ? ObtenerMenorFolioDisponible(conexion, transaccion) : folioActual;

                using (var cmdRest = new NpgsqlCommand(@"
                    UPDATE proyectos_venta
                    SET eliminado = FALSE, numero_folio = @folio_final
                    WHERE id_proyecto = @id_proyecto;", conexion, transaccion))
                {
                    cmdRest.Parameters.AddWithValue("folio_final", folioFinal);
                    cmdRest.Parameters.AddWithValue("id_proyecto", id_proyecto);
                    cmdRest.ExecuteNonQuery();
                }

                transaccion.Commit();
            }

            return ObtenerPorId(id_proyecto);
        }

        public bool EliminarDefinitivo(int id_proyecto)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(
                "DELETE FROM proyectos_venta WHERE id_proyecto = @id_proyecto;", conexion);
            cmd.Parameters.AddWithValue("id_proyecto", id_proyecto);
            return cmd.ExecuteNonQuery() > 0;
        }
    }
}
