using System;
using System.Collections.Generic;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Registro de nuevas solicitudes públicas con folio LUX-YYYY-NNN y consultas de bandeja/papelera.
    /// </summary>
    public partial class SolicitudContactoService
    {
        // genera el siguiente folio consecutivo LUX-YYYY-NNN y registra/reactiva automaticamente al cliente en la tabla clientes
        public (int IdSolicitud, string Folio) Guardar(SolicitudContactoDTO datos)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            string nombreLimpio = datos.Nombre!.Trim();
            string? empresaLimpia = string.IsNullOrWhiteSpace(datos.Empresa) ? null : datos.Empresa.Trim();
            string correoLimpio = datos.Correo!.Trim();
            string telefonoLimpio = datos.Telefono!.Trim();
            string? sectorNormalizado = string.IsNullOrWhiteSpace(datos.Sector)
                ? null
                : ClienteService.NormalizarSector(datos.Sector);
            string sectorCliente = sectorNormalizado ?? ParametrosSolicitudes.SectorPorDefecto;

            DateTime ahora = MemebretePdfService.AhoraMexico();

            int idCreado;
            string folioGenerado;

            using (var transaccion = conexion.BeginTransaction())
            {
                (_, folioGenerado) = ProyectoVentaService.ObtenerSiguienteFolioConsecutivoGlobal(
                    conexion,
                    ahora,
                    transaccion);

                using var comando = new NpgsqlCommand(@"
                    INSERT INTO solicitudes_contacto (
                        folio, nombre, empresa, correo, telefono, sector, tipo_equipo, mensaje,
                        estado_solicitud, correo_cotizacion_enviado, atendida, fecha_creacion
                    )
                    VALUES (
                        @folio, @nombre, @empresa, @correo, @telefono, @sector, @tipo_equipo, @mensaje,
                        'PENDIENTE', FALSE, FALSE, @fecha_creacion
                    )
                    RETURNING id_solicitud;", conexion, transaccion);

                comando.Parameters.AddWithValue("folio", folioGenerado);
                comando.Parameters.AddWithValue("nombre", nombreLimpio);
                comando.Parameters.AddWithValue("empresa", (object?)empresaLimpia ?? DBNull.Value);
                comando.Parameters.AddWithValue("correo", correoLimpio);
                comando.Parameters.AddWithValue("telefono", telefonoLimpio);
                comando.Parameters.AddWithValue("sector", (object?)sectorNormalizado ?? DBNull.Value);
                comando.Parameters.AddWithValue("tipo_equipo", (object?)datos.TipoEquipo?.Trim() ?? DBNull.Value);
                comando.Parameters.AddWithValue("mensaje", (object?)datos.Mensaje?.Trim() ?? DBNull.Value);
                comando.Parameters.AddWithValue("fecha_creacion", ahora);

                idCreado = (int)comando.ExecuteScalar()!;
                transaccion.Commit();
            }

            // Alta o reactivacion automatica en la tabla clientes (aislada con log en consola para nunca fallar en silencio)
            SincronizarClienteDesdeSolicitud(
                conexion,
                nombreLimpio,
                empresaLimpia,
                correoLimpio,
                telefonoLimpio,
                sectorCliente);

            return (idCreado, folioGenerado);
        }

        public List<SolicitudContacto> Listar()
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(
                ParametrosSolicitudes.SelectBaseSolicitudes +
                " WHERE NOT COALESCE(sc.eliminada, FALSE) ORDER BY sc.fecha_creacion DESC, sc.id_solicitud DESC;",
                conexion);

            var lista = new List<SolicitudContacto>();
            using var lector = comando.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(Mapear(lector));
            }
            return lista;
        }

        public List<SolicitudContacto> ListarPapelera()
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(
                ParametrosSolicitudes.SelectBaseSolicitudes +
                " WHERE COALESCE(sc.eliminada, FALSE) = TRUE ORDER BY sc.fecha_eliminacion DESC NULLS LAST, sc.id_solicitud DESC;",
                conexion);

            var lista = new List<SolicitudContacto>();
            using var lector = comando.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(Mapear(lector));
            }
            return lista;
        }

        public SolicitudContacto? ObtenerPorId(int id_solicitud)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(
                ParametrosSolicitudes.SelectBaseSolicitudes + " WHERE sc.id_solicitud = @id_solicitud;",
                conexion);
            comando.Parameters.AddWithValue("id_solicitud", id_solicitud);

            using var lector = comando.ExecuteReader();
            return lector.Read() ? Mapear(lector) : null;
        }
    }
}
