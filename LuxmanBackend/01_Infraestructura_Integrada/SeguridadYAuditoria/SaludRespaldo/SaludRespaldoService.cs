using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    public class EstadoComponenteSaludDTO
    {
        [JsonPropertyName("servicio")]
        public string Servicio { get; set; } = "";

        [JsonPropertyName("operativo")]
        public bool Operativo { get; set; }

        [JsonPropertyName("estado")]
        public string Estado { get; set; } = "";

        [JsonPropertyName("detalle")]
        public string Detalle { get; set; } = "";

        [JsonPropertyName("latencia_ms")]
        public long LatenciaMs { get; set; }
    }

    public class RespuestaSaludSistemaDTO
    {
        [JsonPropertyName("fecha_verificacion")]
        public DateTime FechaVerificacion { get; set; }

        [JsonPropertyName("postgresql")]
        public EstadoComponenteSaludDTO Postgresql { get; set; } = new();

        [JsonPropertyName("mongodb")]
        public EstadoComponenteSaludDTO Mongodb { get; set; } = new();

        [JsonPropertyName("smtp")]
        public EstadoComponenteSaludDTO Smtp { get; set; } = new();
    }

    public class ResumenConteoRespaldoDTO
    {
        [JsonPropertyName("total_clientes")]
        public int TotalClientes { get; set; }

        [JsonPropertyName("total_proyectos_venta")]
        public int TotalProyectosVenta { get; set; }

        [JsonPropertyName("total_solicitudes_contacto")]
        public int TotalSolicitudesContacto { get; set; }
    }

    public class PaqueteRespaldoSistemaDTO
    {
        [JsonPropertyName("sistema")]
        public string Sistema { get; set; } = ParametrosSaludRespaldo.NombreSistemaRespaldo;

        [JsonPropertyName("fecha_generacion")]
        public DateTime FechaGeneracion { get; set; }

        [JsonPropertyName("resumen")]
        public ResumenConteoRespaldoDTO Resumen { get; set; } = new();

        [JsonPropertyName("clientes")]
        public List<Cliente> Clientes { get; set; } = new();

        [JsonPropertyName("proyectos_venta")]
        public List<ProyectoVenta> ProyectosVenta { get; set; } = new();

        [JsonPropertyName("solicitudes_contacto")]
        public List<SolicitudContacto> SolicitudesContacto { get; set; } = new();
    }

    /// <summary>
    /// Servicio de monitoreo de infraestructura en vivo (PostgreSQL 15, MongoDB 7 y SMTP)
    /// y generación de respaldos completos en JSON UTF-8.
    /// </summary>
    public partial class SaludRespaldoService
    {
        private readonly IConfiguration configuracion;
        private readonly string cadenaPostgres;
        private readonly string cadenaMongo;
        private readonly string nombreBdMongo;
        private readonly ClienteService clienteService;
        private readonly ProyectoVentaService proyectoVentaService;
        private readonly SolicitudContactoService solicitudContactoService;

        public SaludRespaldoService(
            IConfiguration configuracion,
            ClienteService clienteService,
            ProyectoVentaService proyectoVentaService,
            SolicitudContactoService solicitudContactoService)
        {
            this.configuracion = configuracion;
            this.clienteService = clienteService;
            this.proyectoVentaService = proyectoVentaService;
            this.solicitudContactoService = solicitudContactoService;

            cadenaPostgres = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion de PostgreSQL.");

            cadenaMongo = configuracion.GetConnectionString("MongoDb") ?? ParametrosSaludRespaldo.CadenaMongoPorDefecto;
            nombreBdMongo = configuracion[ParametrosSaludRespaldo.ClaveConfigBaseDatosMongo] ?? ParametrosSaludRespaldo.BaseDatosMongoPorDefecto;
        }

        private string? LeerVariable(string clave)
        {
            string? valorEnv = Environment.GetEnvironmentVariable(clave);
            if (!string.IsNullOrWhiteSpace(valorEnv)) return valorEnv.Trim();
            string? valorConf = configuracion[clave];
            return string.IsNullOrWhiteSpace(valorConf) ? null : valorConf.Trim();
        }

        public async Task<RespuestaSaludSistemaDTO> VerificarSaludAsync()
        {
            var tareaPostgres = VerificarPostgresAsync();
            var tareaMongo = VerificarMongoAsync();
            var tareaSmtp = VerificarSmtpAsync();

            await Task.WhenAll(tareaPostgres, tareaMongo, tareaSmtp);

            return new RespuestaSaludSistemaDTO
            {
                FechaVerificacion = MemebretePdfService.AhoraMexico(),
                Postgresql = tareaPostgres.Result,
                Mongodb = tareaMongo.Result,
                Smtp = tareaSmtp.Result
            };
        }

        public byte[] GenerarRespaldoJsonBytes()
        {
            var clientes = clienteService.Listar();
            var proyectos = proyectoVentaService.Listar(eliminados: false);
            var solicitudes = solicitudContactoService.Listar();

            var paquete = new PaqueteRespaldoSistemaDTO
            {
                FechaGeneracion = MemebretePdfService.AhoraMexico(),
                Resumen = new ResumenConteoRespaldoDTO
                {
                    TotalClientes = clientes.Count,
                    TotalProyectosVenta = proyectos.Count,
                    TotalSolicitudesContacto = solicitudes.Count
                },
                Clientes = clientes,
                ProyectosVenta = proyectos,
                SolicitudesContacto = solicitudes
            };

            var opciones = new JsonSerializerOptions
            {
                WriteIndented = true,
                Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
            };

            string json = JsonSerializer.Serialize(paquete, opciones);
            return new UTF8Encoding(encoderShouldEmitUTF8Identifier: false).GetBytes(json);
        }
    }
}
