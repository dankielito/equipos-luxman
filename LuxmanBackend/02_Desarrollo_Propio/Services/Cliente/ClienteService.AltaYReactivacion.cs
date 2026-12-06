using System;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Alta de nuevos clientes con deduplicación inteligente y reactivación de registros dados de baja lógica.
    /// </summary>
    public partial class ClienteService
    {
        public Cliente Crear(ClienteRequestDTO datos)
        {
            if (string.IsNullOrWhiteSpace(datos.NombreCliente))
                throw new ArgumentException("El nombre del cliente (nombre_cliente) es obligatorio.");

            string nombreLimpio = datos.NombreCliente.Trim();
            if (nombreLimpio.Length > ParametrosClientes.MaxLongitudNombreCliente)
                throw new ArgumentException("El nombre del cliente no puede exceder 150 caracteres.");

            string? contactoRecibido = string.IsNullOrWhiteSpace(datos.NombreContacto)
                ? null
                : datos.NombreContacto.Trim();
            if (contactoRecibido != null && contactoRecibido.Length > ParametrosClientes.MaxLongitudContacto)
                throw new ArgumentException("El nombre de contacto no puede exceder 200 caracteres.");

            bool tieneContactoExplicito = contactoRecibido != null
                && !string.Equals(contactoRecibido, ParametrosClientes.ContactoPorDefecto, StringComparison.OrdinalIgnoreCase);
            string contactoFinal = contactoRecibido ?? ParametrosClientes.ContactoPorDefecto;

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

            // 1) Si ya existe un cliente con el mismo nombre_cliente, lo reactiva y completa datos faltantes sin duplicar
            int? idPorNombre = null;
            using (var buscarNombre = new NpgsqlCommand(@"
                SELECT id_cliente FROM clientes
                WHERE LOWER(TRIM(nombre_cliente)) = LOWER(TRIM(@nombre_cliente))
                ORDER BY COALESCE(eliminado, FALSE) ASC, id_cliente ASC
                LIMIT 1;", conexion))
            {
                buscarNombre.Parameters.AddWithValue("nombre_cliente", nombreLimpio);
                object? encNombre = buscarNombre.ExecuteScalar();
                if (encNombre != null) idPorNombre = Convert.ToInt32(encNombre);
            }

            if (idPorNombre != null)
            {
                using var completar = new NpgsqlCommand(@"
                    UPDATE clientes
                    SET eliminado = FALSE,
                        nombre_contacto = CASE
                            WHEN @tiene_contacto_explicito THEN @nombre_contacto
                            ELSE COALESCE(NULLIF(TRIM(nombre_contacto), ''), 'Por definir')
                        END,
                        sector = CASE WHEN (sector IS NULL OR sector = 'Otro') AND @sector <> 'Otro' THEN @sector ELSE COALESCE(sector, 'Otro') END,
                        rfc_cliente = COALESCE(NULLIF(rfc_cliente, ''), @rfc_cliente),
                        telefono = COALESCE(NULLIF(telefono, ''), @telefono),
                        correo = COALESCE(NULLIF(correo, ''), @correo)
                    WHERE id_cliente = @id_cliente
                    " + ParametrosClientes.ReturningColumnasCliente, conexion);
                completar.Parameters.AddWithValue("id_cliente", idPorNombre.Value);
                completar.Parameters.AddWithValue("tiene_contacto_explicito", tieneContactoExplicito);
                completar.Parameters.AddWithValue("nombre_contacto", contactoFinal);
                completar.Parameters.AddWithValue("sector", sectorLimpio);
                completar.Parameters.AddWithValue("rfc_cliente", (object?)rfcLimpio ?? DBNull.Value);
                completar.Parameters.AddWithValue("telefono", (object?)telefonoLimpio ?? DBNull.Value);
                completar.Parameters.AddWithValue("correo", (object?)correoLimpio ?? DBNull.Value);

                using var lectorAct = completar.ExecuteReader();
                lectorAct.Read();
                return Mapear(lectorAct);
            }

            // 2) Si existe un cliente eliminado (soft-delete) con el mismo correo, lo reactiva y actualiza sus datos
            if (!string.IsNullOrWhiteSpace(correoLimpio))
            {
                int? idEliminadoCorreo = null;
                using (var buscarCorreoEliminado = new NpgsqlCommand(@"
                    SELECT id_cliente FROM clientes
                    WHERE correo IS NOT NULL
                      AND LOWER(TRIM(correo)) = LOWER(TRIM(@correo))
                      AND COALESCE(eliminado, FALSE) = TRUE
                    ORDER BY id_cliente DESC
                    LIMIT 1;", conexion))
                {
                    buscarCorreoEliminado.Parameters.AddWithValue("correo", correoLimpio);
                    object? encElim = buscarCorreoEliminado.ExecuteScalar();
                    if (encElim != null) idEliminadoCorreo = Convert.ToInt32(encElim);
                }

                if (idEliminadoCorreo != null)
                {
                    using var reactivar = new NpgsqlCommand(@"
                        UPDATE clientes
                        SET eliminado = FALSE,
                            nombre_cliente = @nombre_cliente,
                            nombre_contacto = @nombre_contacto,
                            sector = @sector,
                            rfc_cliente = COALESCE(@rfc_cliente, rfc_cliente),
                            telefono = COALESCE(@telefono, telefono),
                            correo = @correo
                        WHERE id_cliente = @id_cliente
                        " + ParametrosClientes.ReturningColumnasCliente, conexion);
                    reactivar.Parameters.AddWithValue("id_cliente", idEliminadoCorreo.Value);
                    reactivar.Parameters.AddWithValue("nombre_cliente", nombreLimpio);
                    reactivar.Parameters.AddWithValue("nombre_contacto", contactoFinal);
                    reactivar.Parameters.AddWithValue("sector", sectorLimpio);
                    reactivar.Parameters.AddWithValue("rfc_cliente", (object?)rfcLimpio ?? DBNull.Value);
                    reactivar.Parameters.AddWithValue("telefono", (object?)telefonoLimpio ?? DBNull.Value);
                    reactivar.Parameters.AddWithValue("correo", correoLimpio);

                    using var lectorReact = reactivar.ExecuteReader();
                    lectorReact.Read();
                    return Mapear(lectorReact);
                }
            }

            using var insertar = new NpgsqlCommand(@"
                INSERT INTO clientes (nombre_cliente, nombre_contacto, sector, rfc_cliente, telefono, correo, tiene_descuento, eliminado, fecha_alta)
                VALUES (@nombre_cliente, @nombre_contacto, @sector, @rfc_cliente, @telefono, @correo, FALSE, FALSE, NOW())
                " + ParametrosClientes.ReturningColumnasCliente, conexion);

            insertar.Parameters.AddWithValue("nombre_cliente", nombreLimpio);
            insertar.Parameters.AddWithValue("nombre_contacto", contactoFinal);
            insertar.Parameters.AddWithValue("sector", sectorLimpio);
            insertar.Parameters.AddWithValue("rfc_cliente", (object?)rfcLimpio ?? DBNull.Value);
            insertar.Parameters.AddWithValue("telefono", (object?)telefonoLimpio ?? DBNull.Value);
            insertar.Parameters.AddWithValue("correo", (object?)correoLimpio ?? DBNull.Value);

            using var lector = insertar.ExecuteReader();
            lector.Read();
            return Mapear(lector);
        }
    }
}
