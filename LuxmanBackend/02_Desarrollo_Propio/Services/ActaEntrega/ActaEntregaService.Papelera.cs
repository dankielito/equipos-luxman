using System;
using Npgsql;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Operaciones administrativas de papelera, restauración de folios y eliminación definitiva de actas.
    /// </summary>
    public partial class ActaEntregaService
    {
        public ActaEntrega? EnviarAPapelera(int id_acta)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            int filas;
            using (var cmd = new NpgsqlCommand(@"
                UPDATE actas_entrega
                SET eliminada = TRUE,
                    eliminado = TRUE,
                    fecha_eliminacion = NOW()
                WHERE id_acta = @id_acta
                  AND NOT COALESCE(eliminada, eliminado, FALSE);", conexion))
            {
                cmd.Parameters.AddWithValue("id_acta", id_acta);
                filas = cmd.ExecuteNonQuery();
            }

            return filas > 0 ? ObtenerPorId(id_acta) : null;
        }

        public ActaEntrega? RestaurarDePapelera(int id_acta)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using (var transaccion = conexion.BeginTransaction())
            {
                int folioActual;
                using (var cmdBuscar = new NpgsqlCommand(@"
                    SELECT COALESCE(numero_folio, id_acta)
                    FROM actas_entrega
                    WHERE id_acta = @id_acta
                      AND COALESCE(eliminada, eliminado, FALSE) = TRUE
                    FOR UPDATE;", conexion, transaccion))
                {
                    cmdBuscar.Parameters.AddWithValue("id_acta", id_acta);
                    object? valor = cmdBuscar.ExecuteScalar();
                    if (valor == null)
                        return null;
                    folioActual = Convert.ToInt32(valor);
                }

                bool folioOcupado;
                using (var cmdOcupado = new NpgsqlCommand(@"
                    SELECT 1
                    FROM actas_entrega
                    WHERE NOT COALESCE(eliminada, eliminado, FALSE)
                      AND numero_folio = @numero_folio
                      AND id_acta <> @id_acta
                    LIMIT 1;", conexion, transaccion))
                {
                    cmdOcupado.Parameters.AddWithValue("numero_folio", folioActual);
                    cmdOcupado.Parameters.AddWithValue("id_acta", id_acta);
                    folioOcupado = cmdOcupado.ExecuteScalar() != null;
                }

                int folioFinal = (folioActual <= 0 || folioOcupado)
                    ? ObtenerMenorFolioDisponible(conexion, transaccion)
                    : folioActual;

                using (var cmdRestaurar = new NpgsqlCommand(@"
                    UPDATE actas_entrega
                    SET eliminada = FALSE,
                        eliminado = FALSE,
                        fecha_eliminacion = NULL,
                        numero_folio = @numero_folio
                    WHERE id_acta = @id_acta;", conexion, transaccion))
                {
                    cmdRestaurar.Parameters.AddWithValue("numero_folio", folioFinal);
                    cmdRestaurar.Parameters.AddWithValue("id_acta", id_acta);
                    cmdRestaurar.ExecuteNonQuery();
                }

                transaccion.Commit();
            }

            return ObtenerPorId(id_acta);
        }

        public ActaEntrega? EliminarDefinitivamente(int id_acta)
        {
            var existente = ObtenerPorId(id_acta);
            if (existente == null)
                return null;

            if (!existente.Eliminada)
                throw new ArgumentException("Solo se pueden eliminar definitivamente las actas que se encuentran en la papelera.");

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(@"
                DELETE FROM actas_entrega
                WHERE id_acta = @id_acta
                  AND COALESCE(eliminada, eliminado, FALSE) = TRUE;", conexion);
            cmd.Parameters.AddWithValue("id_acta", id_acta);
            int filas = cmd.ExecuteNonQuery();

            return filas > 0 ? existente : null;
        }
    }
}
