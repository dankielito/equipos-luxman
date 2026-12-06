using Npgsql;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Papelera de reciclaje, restauración y borrado seguro con desvinculación de proyectos_venta.
    /// </summary>
    public partial class SolicitudContactoService
    {
        public SolicitudContacto? EnviarAPapelera(int id_solicitud)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(@"
                UPDATE solicitudes_contacto
                SET eliminada = TRUE,
                    fecha_eliminacion = NOW()
                WHERE id_solicitud = @id_solicitud
                  AND NOT COALESCE(eliminada, FALSE);", conexion);
            comando.Parameters.AddWithValue("id_solicitud", id_solicitud);

            if (comando.ExecuteNonQuery() == 0)
                return null;

            return ObtenerPorId(id_solicitud);
        }

        public SolicitudContacto? RestaurarDePapelera(int id_solicitud)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(@"
                UPDATE solicitudes_contacto
                SET eliminada = FALSE,
                    fecha_eliminacion = NULL
                WHERE id_solicitud = @id_solicitud
                  AND COALESCE(eliminada, FALSE) = TRUE;", conexion);
            comando.Parameters.AddWithValue("id_solicitud", id_solicitud);

            if (comando.ExecuteNonQuery() == 0)
                return null;

            return ObtenerPorId(id_solicitud);
        }

        public SolicitudContacto? EliminarDefinitivamente(int id_solicitud)
        {
            var existente = ObtenerPorId(id_solicitud);
            if (existente == null)
                return null;

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var transaccion = conexion.BeginTransaction();

            // desvincula de forma segura cualquier proyecto en proyectos_venta para nunca borrar ni fallar por llave foranea
            using (var desvincular = new NpgsqlCommand(@"
                UPDATE proyectos_venta
                SET id_solicitud = NULL
                WHERE id_solicitud = @id_solicitud;", conexion, transaccion))
            {
                desvincular.Parameters.AddWithValue("id_solicitud", id_solicitud);
                desvincular.ExecuteNonQuery();
            }

            int filas;
            using (var eliminar = new NpgsqlCommand(@"
                DELETE FROM solicitudes_contacto
                WHERE id_solicitud = @id_solicitud;", conexion, transaccion))
            {
                eliminar.Parameters.AddWithValue("id_solicitud", id_solicitud);
                filas = eliminar.ExecuteNonQuery();
            }

            transaccion.Commit();
            return filas > 0 ? existente : null;
        }

        public int VaciarPapelera()
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var transaccion = conexion.BeginTransaction();

            using (var desvincular = new NpgsqlCommand(@"
                UPDATE proyectos_venta
                SET id_solicitud = NULL
                WHERE id_solicitud IN (
                    SELECT id_solicitud
                    FROM solicitudes_contacto
                    WHERE COALESCE(eliminada, FALSE) = TRUE
                );", conexion, transaccion))
            {
                desvincular.ExecuteNonQuery();
            }

            int eliminadas;
            using (var vaciar = new NpgsqlCommand(@"
                DELETE FROM solicitudes_contacto
                WHERE COALESCE(eliminada, FALSE) = TRUE;", conexion, transaccion))
            {
                eliminadas = vaciar.ExecuteNonQuery();
            }

            transaccion.Commit();
            return eliminadas;
        }
    }
}
