using System;
using Npgsql;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Sincronización automática e idempotente de prospectos hacia el directorio de clientes.
    /// </summary>
    public partial class SolicitudContactoService
    {
        private static void SincronizarClienteDesdeSolicitud(
            NpgsqlConnection conexion,
            string nombreLimpio,
            string? empresaLimpia,
            string correoLimpio,
            string telefonoLimpio,
            string sectorCliente)
        {
            string nombreClienteAlta = !string.IsNullOrWhiteSpace(empresaLimpia)
                ? empresaLimpia!
                : nombreLimpio;

            if (string.IsNullOrWhiteSpace(nombreClienteAlta))
                return;

            string nombreContactoAlta = !string.IsNullOrWhiteSpace(nombreLimpio)
                ? nombreLimpio
                : ParametrosSolicitudes.ContactoPorDefecto;

            if (nombreClienteAlta.Length > ParametrosSolicitudes.MaxLongitudNombre)
                nombreClienteAlta = nombreClienteAlta.Substring(0, ParametrosSolicitudes.MaxLongitudNombre);
            if (nombreContactoAlta.Length > ParametrosSolicitudes.MaxLongitudContactoCliente)
                nombreContactoAlta = nombreContactoAlta.Substring(0, ParametrosSolicitudes.MaxLongitudContactoCliente);
            if (telefonoLimpio.Length > ParametrosSolicitudes.MaxLongitudTelefono)
                telefonoLimpio = telefonoLimpio.Substring(0, ParametrosSolicitudes.MaxLongitudTelefono);
            if (correoLimpio.Length > ParametrosSolicitudes.MaxLongitudCorreo)
                correoLimpio = correoLimpio.Substring(0, ParametrosSolicitudes.MaxLongitudCorreo);

            bool tieneContactoReal = !string.IsNullOrWhiteSpace(nombreContactoAlta)
                && !string.Equals(nombreContactoAlta, ParametrosSolicitudes.ContactoPorDefecto, StringComparison.OrdinalIgnoreCase);

            try
            {
                // A) Si ya existe un cliente con el mismo nombre_cliente (activo o eliminado), reactiva y actualiza nombre_contacto / contacto
                int? idPorNombre = null;
                using (var cmdPorNombre = new NpgsqlCommand(@"
                    SELECT id_cliente
                    FROM clientes
                    WHERE LOWER(TRIM(nombre_cliente)) = LOWER(TRIM(@nombre_cliente))
                    ORDER BY COALESCE(eliminado, FALSE) ASC, id_cliente ASC
                    LIMIT 1;", conexion))
                {
                    cmdPorNombre.Parameters.AddWithValue("nombre_cliente", nombreClienteAlta);
                    object? resNombre = cmdPorNombre.ExecuteScalar();
                    if (resNombre != null)
                        idPorNombre = Convert.ToInt32(resNombre);
                }

                if (idPorNombre.HasValue)
                {
                    using var cmdReactivarNombre = new NpgsqlCommand(@"
                        UPDATE clientes
                        SET eliminado = FALSE,
                            nombre_contacto = CASE
                                WHEN @tiene_contacto_real THEN @nombre_contacto
                                ELSE COALESCE(NULLIF(TRIM(nombre_contacto), ''), 'Por definir')
                            END,
                            telefono = COALESCE(NULLIF(@telefono, ''), telefono),
                            correo = COALESCE(NULLIF(@correo, ''), correo),
                            sector = CASE WHEN @sector <> 'Otro' THEN @sector ELSE COALESCE(NULLIF(TRIM(sector), ''), 'Otro') END
                        WHERE id_cliente = @id_cliente;", conexion);
                    cmdReactivarNombre.Parameters.AddWithValue("tiene_contacto_real", tieneContactoReal);
                    cmdReactivarNombre.Parameters.AddWithValue("nombre_contacto", nombreContactoAlta);
                    cmdReactivarNombre.Parameters.AddWithValue("telefono", telefonoLimpio);
                    cmdReactivarNombre.Parameters.AddWithValue("correo", correoLimpio);
                    cmdReactivarNombre.Parameters.AddWithValue("sector", sectorCliente);
                    cmdReactivarNombre.Parameters.AddWithValue("id_cliente", idPorNombre.Value);
                    cmdReactivarNombre.ExecuteNonQuery();
                    return;
                }

                // B) Verificar si ya existe un registro en clientes con el mismo correo (insensible a mayusculas/minusculas)
                int? idPorCorreo = null;
                bool estabaEliminado = false;
                if (!string.IsNullOrWhiteSpace(correoLimpio))
                {
                    using var cmdPorCorreo = new NpgsqlCommand(@"
                        SELECT id_cliente, COALESCE(eliminado, FALSE)
                        FROM clientes
                        WHERE correo IS NOT NULL
                          AND LOWER(TRIM(correo)) = LOWER(TRIM(@correo))
                        ORDER BY COALESCE(eliminado, FALSE) ASC, id_cliente DESC
                        LIMIT 1;", conexion);
                    cmdPorCorreo.Parameters.AddWithValue("correo", correoLimpio);
                    using var lectorCorreo = cmdPorCorreo.ExecuteReader();
                    if (lectorCorreo.Read())
                    {
                        idPorCorreo = lectorCorreo.GetInt32(0);
                        estabaEliminado = lectorCorreo.GetBoolean(1);
                    }
                }

                if (idPorCorreo.HasValue)
                {
                    if (estabaEliminado)
                    {
                        using var cmdReactivarCorreo = new NpgsqlCommand(@"
                            UPDATE clientes
                            SET eliminado = FALSE,
                                nombre_cliente = @nombre_cliente,
                                nombre_contacto = @nombre_contacto,
                                telefono = @telefono,
                                sector = @sector
                            WHERE id_cliente = @id_cliente;", conexion);
                        cmdReactivarCorreo.Parameters.AddWithValue("nombre_cliente", nombreClienteAlta);
                        cmdReactivarCorreo.Parameters.AddWithValue("nombre_contacto", nombreContactoAlta);
                        cmdReactivarCorreo.Parameters.AddWithValue("telefono", telefonoLimpio);
                        cmdReactivarCorreo.Parameters.AddWithValue("sector", sectorCliente);
                        cmdReactivarCorreo.Parameters.AddWithValue("id_cliente", idPorCorreo.Value);
                        cmdReactivarCorreo.ExecuteNonQuery();
                        return;
                    }

                    if (string.IsNullOrWhiteSpace(empresaLimpia))
                    {
                        using var cmdCompletar = new NpgsqlCommand(@"
                            UPDATE clientes
                            SET nombre_contacto = CASE
                                    WHEN @tiene_contacto_real AND (nombre_contacto IS NULL OR TRIM(nombre_contacto) = '' OR LOWER(TRIM(nombre_contacto)) = 'por definir')
                                    THEN @nombre_contacto
                                    ELSE COALESCE(NULLIF(TRIM(nombre_contacto), ''), 'Por definir')
                                END,
                                telefono = COALESCE(NULLIF(telefono, ''), @telefono),
                                sector = CASE WHEN (sector IS NULL OR sector = 'Otro') AND @sector <> 'Otro' THEN @sector ELSE COALESCE(sector, 'Otro') END
                            WHERE id_cliente = @id_cliente;", conexion);
                        cmdCompletar.Parameters.AddWithValue("tiene_contacto_real", tieneContactoReal);
                        cmdCompletar.Parameters.AddWithValue("nombre_contacto", nombreContactoAlta);
                        cmdCompletar.Parameters.AddWithValue("telefono", telefonoLimpio);
                        cmdCompletar.Parameters.AddWithValue("sector", sectorCliente);
                        cmdCompletar.Parameters.AddWithValue("id_cliente", idPorCorreo.Value);
                        cmdCompletar.ExecuteNonQuery();
                        return;
                    }

                    bool tieneProyectosPrevios;
                    using (var cmdProy = new NpgsqlCommand(@"
                        SELECT 1
                        FROM proyectos_venta
                        WHERE id_cliente = @id_cliente
                          AND NOT COALESCE(eliminado, FALSE)
                        LIMIT 1;", conexion))
                    {
                        cmdProy.Parameters.AddWithValue("id_cliente", idPorCorreo.Value);
                        tieneProyectosPrevios = cmdProy.ExecuteScalar() != null;
                    }

                    if (!tieneProyectosPrevios)
                    {
                        using var cmdActualizarEmpresa = new NpgsqlCommand(@"
                            UPDATE clientes
                            SET eliminado = FALSE,
                                nombre_cliente = @nombre_cliente,
                                nombre_contacto = @nombre_contacto,
                                telefono = @telefono,
                                sector = @sector
                            WHERE id_cliente = @id_cliente;", conexion);
                        cmdActualizarEmpresa.Parameters.AddWithValue("nombre_cliente", nombreClienteAlta);
                        cmdActualizarEmpresa.Parameters.AddWithValue("nombre_contacto", nombreContactoAlta);
                        cmdActualizarEmpresa.Parameters.AddWithValue("telefono", telefonoLimpio);
                        cmdActualizarEmpresa.Parameters.AddWithValue("sector", sectorCliente);
                        cmdActualizarEmpresa.Parameters.AddWithValue("id_cliente", idPorCorreo.Value);
                        cmdActualizarEmpresa.ExecuteNonQuery();
                        return;
                    }
                }

                // C) Si no existe (o es una nueva razon social independiente), insertar en clientes
                const string sqlInsertarCliente = @"
                    INSERT INTO clientes (
                        nombre_cliente, nombre_contacto, sector, rfc_cliente, telefono, correo, tiene_descuento, eliminado, fecha_alta
                    )
                    VALUES (
                        @nombre_cliente, @nombre_contacto, @sector, NULL, @telefono, @correo, FALSE, FALSE, NOW()
                    );";

                using var cmdInsertarCliente = new NpgsqlCommand(sqlInsertarCliente, conexion);
                cmdInsertarCliente.Parameters.AddWithValue("nombre_cliente", nombreClienteAlta);
                cmdInsertarCliente.Parameters.AddWithValue("nombre_contacto", nombreContactoAlta);
                cmdInsertarCliente.Parameters.AddWithValue("sector", sectorCliente);
                cmdInsertarCliente.Parameters.AddWithValue("telefono", string.IsNullOrWhiteSpace(telefonoLimpio) ? DBNull.Value : telefonoLimpio);
                cmdInsertarCliente.Parameters.AddWithValue("correo", string.IsNullOrWhiteSpace(correoLimpio) ? DBNull.Value : correoLimpio);
                cmdInsertarCliente.ExecuteNonQuery();
            }
            catch (Exception errorCliente)
            {
                Console.WriteLine($"[SolicitudContactoService] Error al insertar/reactivar cliente '{nombreClienteAlta}' ({correoLimpio}): {errorCliente}");
            }
        }
    }
}
