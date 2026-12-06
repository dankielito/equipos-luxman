using System;
using System.Diagnostics;
using System.IO;
using System.Net.Security;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using MongoDB.Bson;
using MongoDB.Driver;
using Npgsql;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Sondeos individuales de disponibilidad y latencia hacia PostgreSQL 15, MongoDB 7 y servidor SMTP.
    /// </summary>
    public partial class SaludRespaldoService
    {
        private async Task<EstadoComponenteSaludDTO> VerificarPostgresAsync()
        {
            var reloj = Stopwatch.StartNew();
            try
            {
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(ParametrosSaludRespaldo.TimeoutPostgresSegundos));
                await using var conexion = new NpgsqlConnection(cadenaPostgres);
                await conexion.OpenAsync(cts.Token);

                await using var cmd = new NpgsqlCommand("SELECT COUNT(*) FROM proyectos_venta WHERE NOT COALESCE(eliminado, FALSE);", conexion);
                long proyectosActivos = Convert.ToInt64(await cmd.ExecuteScalarAsync(cts.Token));
                reloj.Stop();

                return new EstadoComponenteSaludDTO
                {
                    Servicio = ParametrosSaludRespaldo.ServicioPostgres,
                    Operativo = true,
                    Estado = ParametrosSaludRespaldo.EstadoOperativo,
                    Detalle = $"Conexión verificada en vivo ({proyectosActivos} proyectos comerciales registrados).",
                    LatenciaMs = reloj.ElapsedMilliseconds
                };
            }
            catch (Exception error)
            {
                reloj.Stop();
                return new EstadoComponenteSaludDTO
                {
                    Servicio = ParametrosSaludRespaldo.ServicioPostgres,
                    Operativo = false,
                    Estado = ParametrosSaludRespaldo.EstadoError,
                    Detalle = "Fallo al conectar con PostgreSQL: " + error.Message,
                    LatenciaMs = reloj.ElapsedMilliseconds
                };
            }
        }

        private async Task<EstadoComponenteSaludDTO> VerificarMongoAsync()
        {
            var reloj = Stopwatch.StartNew();
            try
            {
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(ParametrosSaludRespaldo.TimeoutMongoSegundos));
                var ajustes = MongoClientSettings.FromConnectionString(cadenaMongo);
                ajustes.ServerSelectionTimeout = TimeSpan.FromSeconds(ParametrosSaludRespaldo.TimeoutMongoSegundos);
                ajustes.ConnectTimeout = TimeSpan.FromSeconds(ParametrosSaludRespaldo.TimeoutMongoSegundos);

                var cliente = new MongoClient(ajustes);
                var bd = cliente.GetDatabase(nombreBdMongo);
                await bd.RunCommandAsync((Command<BsonDocument>)"{ping:1}", cancellationToken: cts.Token);

                long docsMemebretes = await bd.GetCollection<BsonDocument>(MemebreteRepository.NombreColeccion)
                    .CountDocumentsAsync(FilterDefinition<BsonDocument>.Empty, cancellationToken: cts.Token);
                reloj.Stop();

                return new EstadoComponenteSaludDTO
                {
                    Servicio = ParametrosSaludRespaldo.ServicioMongo,
                    Operativo = true,
                    Estado = ParametrosSaludRespaldo.EstadoOperativo,
                    Detalle = $"Conexión verificada en vivo (colección {MemebreteRepository.NombreColeccion}: {docsMemebretes} documentos).",
                    LatenciaMs = reloj.ElapsedMilliseconds
                };
            }
            catch (Exception error)
            {
                reloj.Stop();
                return new EstadoComponenteSaludDTO
                {
                    Servicio = ParametrosSaludRespaldo.ServicioMongo,
                    Operativo = false,
                    Estado = ParametrosSaludRespaldo.EstadoError,
                    Detalle = "Fallo al conectar con MongoDB: " + error.Message,
                    LatenciaMs = reloj.ElapsedMilliseconds
                };
            }
        }

        private async Task<EstadoComponenteSaludDTO> VerificarSmtpAsync()
        {
            var reloj = Stopwatch.StartNew();
            string host = LeerVariable(ParametrosCorreo.EnvSmtpHost) ?? ParametrosCorreo.HostSmtpPorDefecto;
            int puerto = int.TryParse(LeerVariable(ParametrosCorreo.EnvSmtpPort), out int p) && p > 0
                ? p
                : ParametrosCorreo.PuertoSslImplicito;
            string? usuario = LeerVariable(ParametrosCorreo.EnvSmtpUser);
            string? contrasena = LeerVariable(ParametrosCorreo.EnvSmtpPass);

            if (string.IsNullOrWhiteSpace(usuario) || string.IsNullOrWhiteSpace(contrasena))
            {
                reloj.Stop();
                return new EstadoComponenteSaludDTO
                {
                    Servicio = ParametrosSaludRespaldo.ServicioSmtp,
                    Operativo = false,
                    Estado = ParametrosSaludRespaldo.EstadoError,
                    Detalle = $"Variables SMTP_USER / SMTP_PASS no configuradas en el servidor ({host}:{puerto}).",
                    LatenciaMs = reloj.ElapsedMilliseconds
                };
            }

            try
            {
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(ParametrosSaludRespaldo.TimeoutSmtpSegundos));
                using var clienteTcp = new TcpClient();
                await clienteTcp.ConnectAsync(host, puerto, cts.Token);

                if (puerto == ParametrosCorreo.PuertoSslImplicito)
                {
                    using var flujoSsl = new SslStream(clienteTcp.GetStream(), leaveInnerStreamOpen: false);
                    await flujoSsl.AuthenticateAsClientAsync(host);
                    using var lector = new StreamReader(flujoSsl, Encoding.ASCII);
                    using var escritor = new StreamWriter(flujoSsl, Encoding.ASCII) { NewLine = "\r\n", AutoFlush = true };
                    string? saludo = await lector.ReadLineAsync();
                    await escritor.WriteLineAsync("QUIT");

                    if (string.IsNullOrWhiteSpace(saludo) || !saludo.StartsWith("220", StringComparison.Ordinal))
                    {
                        throw new IOException("Saludo SMTP inesperado: " + (saludo ?? "vacío"));
                    }
                }

                reloj.Stop();
                return new EstadoComponenteSaludDTO
                {
                    Servicio = ParametrosSaludRespaldo.ServicioSmtp,
                    Operativo = true,
                    Estado = ParametrosSaludRespaldo.EstadoOperativo,
                    Detalle = $"Servidor {host}:{puerto} alcanzable y cuenta configurada ({usuario}).",
                    LatenciaMs = reloj.ElapsedMilliseconds
                };
            }
            catch (Exception error)
            {
                reloj.Stop();
                return new EstadoComponenteSaludDTO
                {
                    Servicio = ParametrosSaludRespaldo.ServicioSmtp,
                    Operativo = false,
                    Estado = ParametrosSaludRespaldo.EstadoError,
                    Detalle = $"No se pudo establecer conexión con {host}:{puerto}: {error.Message}",
                    LatenciaMs = reloj.ElapsedMilliseconds
                };
            }
        }
    }
}
