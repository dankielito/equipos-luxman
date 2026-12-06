using System;
using System.Collections.Generic;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Consultas de historial, búsqueda por identificador y operaciones de papelera y restauración de folios.
    /// </summary>
    public partial class CalculoTanqueService
    {
        public List<CalculoTanque> Listar(bool eliminados = false)
        {
            var lista = new List<CalculoTanque>();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(
                ParametrosCalculoTanque.SelectColumnasCalculos +
                " WHERE COALESCE(ct.eliminado, FALSE) = @eliminado ORDER BY ct.numero_folio ASC, ct.fecha_creacion DESC;",
                conexion);
            comando.Parameters.AddWithValue("eliminado", eliminados);

            using var lector = comando.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(Mapear(lector));
            }

            return lista;
        }

        public CalculoTanque? ObtenerPorId(int id_calculo)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(
                ParametrosCalculoTanque.SelectColumnasCalculos + " WHERE ct.id_calculo = @id_calculo;",
                conexion);
            comando.Parameters.AddWithValue("id_calculo", id_calculo);

            using var lector = comando.ExecuteReader();
            return lector.Read() ? Mapear(lector) : null;
        }

        public bool MoverAPapelera(int id_calculo)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(@"
                UPDATE calculos_tanques
                SET eliminado = TRUE
                WHERE id_calculo = @id_calculo AND NOT COALESCE(eliminado, FALSE);", conexion);
            comando.Parameters.AddWithValue("id_calculo", id_calculo);
            return comando.ExecuteNonQuery() > 0;
        }

        // restaura un registro desde la papelera; si su numero_folio ya fue ocupado, le reasigna el menor disponible
        public CalculoTanque? Restaurar(int id_calculo)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var transaccion = conexion.BeginTransaction();

            int folioActual;
            using (var cmdLeer = new NpgsqlCommand(@"
                SELECT COALESCE(numero_folio, 0)
                FROM calculos_tanques
                WHERE id_calculo = @id_calculo AND COALESCE(eliminado, FALSE) = TRUE;", conexion, transaccion))
            {
                cmdLeer.Parameters.AddWithValue("id_calculo", id_calculo);
                object? res = cmdLeer.ExecuteScalar();
                if (res == null) return null;
                folioActual = Convert.ToInt32(res);
            }

            bool ocupado = folioActual <= 0;
            if (!ocupado)
            {
                using var cmdOcupado = new NpgsqlCommand(@"
                    SELECT 1 FROM calculos_tanques
                    WHERE NOT COALESCE(eliminado, FALSE)
                      AND numero_folio = @folio
                      AND id_calculo <> @id_calculo
                    LIMIT 1;", conexion, transaccion);
                cmdOcupado.Parameters.AddWithValue("folio", folioActual);
                cmdOcupado.Parameters.AddWithValue("id_calculo", id_calculo);
                ocupado = cmdOcupado.ExecuteScalar() != null;
            }

            int folioFinal = ocupado ? ObtenerMenorFolioDisponible(conexion) : folioActual;

            using (var cmdRestaurar = new NpgsqlCommand(@"
                UPDATE calculos_tanques
                SET eliminado = FALSE, numero_folio = @folio_final
                WHERE id_calculo = @id_calculo;", conexion, transaccion))
            {
                cmdRestaurar.Parameters.AddWithValue("folio_final", folioFinal);
                cmdRestaurar.Parameters.AddWithValue("id_calculo", id_calculo);
                cmdRestaurar.ExecuteNonQuery();
            }

            transaccion.Commit();
            return ObtenerPorId(id_calculo);
        }

        public bool EliminarDefinitivo(int id_calculo)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(
                "DELETE FROM calculos_tanques WHERE id_calculo = @id_calculo;", conexion);
            comando.Parameters.AddWithValue("id_calculo", id_calculo);
            return comando.ExecuteNonQuery() > 0;
        }
    }
}
