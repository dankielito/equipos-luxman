using System;
using System.Collections.Generic;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Consulta del directorio activo, actualización de datos fiscales/contacto y baja lógica de clientes.
    /// </summary>
    public partial class ClienteService
    {
        public List<Cliente> Listar()
        {
            var lista = new List<Cliente>();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTablaYSemilla(conexion);

            using var comando = new NpgsqlCommand(@"
                SELECT id_cliente,
                       nombre_cliente,
                       COALESCE(NULLIF(TRIM(nombre_contacto), ''), 'Por definir') AS nombre_contacto,
                       sector,
                       rfc_cliente,
                       telefono,
                       correo,
                       tiene_descuento,
                       fecha_alta
                FROM clientes
                WHERE NOT COALESCE(eliminado, FALSE)
                ORDER BY nombre_cliente ASC;", conexion);

            using var lector = comando.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(Mapear(lector));
            }

            return lista;
        }

        public Cliente? Actualizar(int id_cliente, ClienteRequestDTO datos)
        {
            if (string.IsNullOrWhiteSpace(datos.NombreCliente))
                throw new ArgumentException("El nombre del cliente (nombre_cliente) es obligatorio.");

            string nombreLimpio = datos.NombreCliente.Trim();
            if (nombreLimpio.Length > ParametrosClientes.MaxLongitudNombreCliente)
                throw new ArgumentException("El nombre del cliente no puede exceder 150 caracteres.");

            string contactoFinal = string.IsNullOrWhiteSpace(datos.NombreContacto)
                ? ParametrosClientes.ContactoPorDefecto
                : datos.NombreContacto.Trim();
            if (contactoFinal.Length > ParametrosClientes.MaxLongitudContacto)
                throw new ArgumentException("El nombre de contacto no puede exceder 200 caracteres.");

            string sectorLimpio = NormalizarSector(datos.Sector);
            string? rfcLimpio = string.IsNullOrWhiteSpace(datos.RfcCliente) ? null : datos.RfcCliente.Trim().ToUpperInvariant();
            string? telefonoLimpio = string.IsNullOrWhiteSpace(datos.Telefono) ? null : datos.Telefono.Trim();
            string? correoLimpio = string.IsNullOrWhiteSpace(datos.Correo) ? null : datos.Correo.Trim();

            if (rfcLimpio != null && rfcLimpio.Length > ParametrosClientes.MaxLongitudRfc)
                throw new ArgumentException("El RFC no puede exceder 20 caracteres.");
            if (telefonoLimpio != null && telefonoLimpio.Length > ParametrosClientes.MaxLongitudTelefono)
                throw new ArgumentException("El teléfono no puede exceder 30 caracteres.");
            if (correoLimpio != null && correoLimpio.Length > ParametrosClientes.MaxLongitudCorreo)
                throw new ArgumentException("El correo no puede exceder 150 caracteres.");

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTablaYSemilla(conexion);

            using var actualizar = new NpgsqlCommand(@"
                UPDATE clientes
                SET nombre_cliente = @nombre_cliente,
                    nombre_contacto = @nombre_contacto,
                    sector = @sector,
                    rfc_cliente = @rfc_cliente,
                    telefono = @telefono,
                    correo = @correo
                WHERE id_cliente = @id_cliente
                " + ParametrosClientes.ReturningColumnasCliente, conexion);

            actualizar.Parameters.AddWithValue("id_cliente", id_cliente);
            actualizar.Parameters.AddWithValue("nombre_cliente", nombreLimpio);
            actualizar.Parameters.AddWithValue("nombre_contacto", contactoFinal);
            actualizar.Parameters.AddWithValue("sector", sectorLimpio);
            actualizar.Parameters.AddWithValue("rfc_cliente", (object?)rfcLimpio ?? DBNull.Value);
            actualizar.Parameters.AddWithValue("telefono", (object?)telefonoLimpio ?? DBNull.Value);
            actualizar.Parameters.AddWithValue("correo", (object?)correoLimpio ?? DBNull.Value);

            using var lector = actualizar.ExecuteReader();
            return lector.Read() ? Mapear(lector) : null;
        }

        // aplica borrado logico (eliminado = TRUE) para poder reactivar al cliente si vuelve a cotizar y sin romper historicos
        public bool Eliminar(int id_cliente)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTablaYSemilla(conexion);

            using var eliminar = new NpgsqlCommand(@"
                UPDATE clientes
                SET eliminado = TRUE
                WHERE id_cliente = @id_cliente
                  AND NOT COALESCE(eliminado, FALSE);", conexion);
            eliminar.Parameters.AddWithValue("id_cliente", id_cliente);
            return eliminar.ExecuteNonQuery() > 0;
        }
    }
}
