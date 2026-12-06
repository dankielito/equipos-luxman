using System;
using System.Collections.Generic;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Consultas de actas activas, papelera, búsqueda por identificador y mapeo desde PostgreSQL.
    /// </summary>
    public partial class ActaEntregaService
    {
        public List<ActaEntrega> Listar()
        {
            var lista = new List<ActaEntrega>();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(
                ParametrosActasEntrega.SelectBaseActasEntrega +
                " WHERE NOT COALESCE(ae.eliminada, ae.eliminado, FALSE) ORDER BY ae.fecha_entrega DESC, ae.id_acta DESC;",
                conexion);

            using var lector = cmd.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(Mapear(lector));
            }

            return lista;
        }

        public List<ActaEntrega> ListarPapelera()
        {
            var lista = new List<ActaEntrega>();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(
                ParametrosActasEntrega.SelectBaseActasEntrega +
                " WHERE COALESCE(ae.eliminada, ae.eliminado, FALSE) = TRUE ORDER BY ae.fecha_eliminacion DESC NULLS LAST, ae.fecha_entrega DESC, ae.id_acta DESC;",
                conexion);

            using var lector = cmd.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(Mapear(lector));
            }

            return lista;
        }

        public ActaEntrega? ObtenerPorId(int id_acta)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(
                ParametrosActasEntrega.SelectBaseActasEntrega + " WHERE ae.id_acta = @id_acta;",
                conexion);
            cmd.Parameters.AddWithValue("id_acta", id_acta);

            using var lector = cmd.ExecuteReader();
            return lector.Read() ? Mapear(lector) : null;
        }

        private static ActaEntrega Mapear(NpgsqlDataReader lector)
        {
            int idActa = lector.GetInt32(0);
            int numFolioActa = lector.IsDBNull(1) ? idActa : lector.GetInt32(1);
            if (numFolioActa <= 0) numFolioActa = idActa;
            DateTime fechaEntrega = lector.IsDBNull(11) ? DateTime.Now : lector.GetDateTime(11);

            string? codigoExactoProy = lector.FieldCount > 13 && !lector.IsDBNull(13)
                ? lector.GetString(13).Trim()
                : null;

            string? folioProy = null;
            if (!string.IsNullOrWhiteSpace(codigoExactoProy))
            {
                folioProy = codigoExactoProy.ToUpperInvariant();
            }
            else if (!lector.IsDBNull(3))
            {
                int numProy = lector.GetInt32(3);
                DateTime fechaProy = lector.IsDBNull(4) ? fechaEntrega : lector.GetDateTime(4);
                folioProy = ProyectoVentaService.FormatearCodigoFolio(numProy, fechaProy);
            }

            bool eliminada = lector.FieldCount > 14
                ? (!lector.IsDBNull(14) && lector.GetBoolean(14))
                : (!lector.IsDBNull(12) && lector.GetBoolean(12));

            DateTimeOffset? fechaEliminacion = null;
            if (lector.FieldCount > 15 && !lector.IsDBNull(15))
            {
                object valorFecha = lector.GetValue(15);
                if (valorFecha is DateTimeOffset dto)
                    fechaEliminacion = dto;
                else if (valorFecha is DateTime dt)
                    fechaEliminacion = new DateTimeOffset(DateTime.SpecifyKind(dt, DateTimeKind.Utc));
            }

            return new ActaEntrega
            {
                IdActa = idActa,
                NumeroFolio = numFolioActa,
                CodigoFolio = FormatearCodigoActa(numFolioActa, fechaEntrega),
                IdProyecto = lector.IsDBNull(2) ? null : lector.GetInt32(2),
                FolioProyecto = folioProy,
                NombreProyecto = lector.IsDBNull(5) ? null : lector.GetString(5),
                NombreCliente = lector.IsDBNull(6) ? null : lector.GetString(6),
                NombreReceptor = lector.IsDBNull(7) ? "" : lector.GetString(7),
                PuestoReceptor = lector.IsDBNull(8) ? null : lector.GetString(8),
                Observaciones = lector.IsDBNull(9) ? null : lector.GetString(9),
                FirmaBase64 = lector.IsDBNull(10) ? "" : lector.GetString(10),
                FechaEntrega = fechaEntrega,
                Eliminado = eliminada,
                Eliminada = eliminada,
                FechaEliminacion = fechaEliminacion
            };
        }
    }
}
