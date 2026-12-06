using System;
using System.Collections.Generic;
using Microsoft.Extensions.Configuration;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio de cotizaciones técnicas en PostgreSQL.
    /// Contiene constructor, normalización de tipos de fondo y alta de cotizaciones.
    /// </summary>
    public partial class CotizacionService
    {
        private readonly string cadenaConexion;

        public CotizacionService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        public static string? NormalizarTipoFondo(string? tipoFondo)
        {
            if (string.IsNullOrWhiteSpace(tipoFondo)) return null;
            string limpio = tipoFondo.Trim();
            if (limpio.Equals("Conico", StringComparison.OrdinalIgnoreCase) ||
                limpio.Equals(ParametrosCotizaciones.FondoConico, StringComparison.OrdinalIgnoreCase))
                return ParametrosCotizaciones.FondoConico;
            if (limpio.Equals("Toriesferico", StringComparison.OrdinalIgnoreCase) ||
                limpio.Equals(ParametrosCotizaciones.FondoToriesferico, StringComparison.OrdinalIgnoreCase))
                return ParametrosCotizaciones.FondoToriesferico;
            if (limpio.Equals(ParametrosCotizaciones.FondoPlano, StringComparison.OrdinalIgnoreCase))
                return ParametrosCotizaciones.FondoPlano;
            return ParametrosCotizaciones.FondosValidos.Contains(limpio) ? limpio : null;
        }

        private static int ObtenerMenorFolioDisponible(NpgsqlConnection conexion)
        {
            var ocupados = new List<int>();
            using var cmd = new NpgsqlCommand(@"
                SELECT DISTINCT numero_folio
                FROM cotizaciones
                WHERE NOT COALESCE(eliminado, FALSE) AND numero_folio > 0
                ORDER BY numero_folio ASC;", conexion);
            using var lector = cmd.ExecuteReader();
            while (lector.Read())
            {
                ocupados.Add(lector.GetInt32(0));
            }
            return CalculoTanqueService.CalcularMenorEnteroDisponible(ocupados);
        }

        public Cotizacion CrearCotizacion(CotizacionRequestDTO datos)
        {
            if (datos.RadioM <= 0)
                throw new ArgumentException("El radio del tanque (radio_m) debe ser mayor a cero.");

            if (datos.LongitudM <= 0)
                throw new ArgumentException("La longitud del tanque (longitud_m) debe ser mayor a cero.");

            string? fondoNormalizado = NormalizarTipoFondo(datos.TipoFondo);
            if (fondoNormalizado == null)
                throw new ArgumentException("El tipo de fondo solo puede ser Plano, Cónico o Toriesférico.");

            if (datos.TipoAcero != ParametrosCotizaciones.Acero304 && datos.TipoAcero != ParametrosCotizaciones.Acero316)
                throw new ArgumentException("El tipo de acero solo puede ser 304 o 316.");

            double radio = (double)datos.RadioM;
            double longitud = (double)datos.LongitudM;
            double diametro = 2.0 * radio;
            double volumen = Math.PI * radio * radio * longitud;
            double litros = volumen * ParametrosCotizaciones.LitrosPorMetroCubico;
            double perimetro = Math.PI * diametro;
            double areaLamina = perimetro * longitud;

            decimal litrosRedondeados = Math.Round((decimal)litros, 2);
            if (litrosRedondeados <= 0)
                throw new ArgumentException("Las dimensiones ingresadas producen un volumen menor o igual a cero.");

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarEsquema(conexion);

            int folioDisponible = ObtenerMenorFolioDisponible(conexion);

            var nueva = new Cotizacion
            {
                NumeroFolio = folioDisponible,
                IdCliente = datos.IdCliente,
                RadioM = Math.Round(datos.RadioM, 4),
                LongitudM = Math.Round(datos.LongitudM, 4),
                TipoFondo = fondoNormalizado,
                DiametroM = Math.Round((decimal)diametro, 4),
                VolumenM3 = Math.Round((decimal)volumen, 4),
                LitrosTanque = litrosRedondeados,
                PerimetroM = Math.Round((decimal)perimetro, 4),
                AreaLaminaM2 = Math.Round((decimal)areaLamina, 4),
                TipoAcero = datos.TipoAcero,
                TieneAgitacion = datos.TieneAgitacion,
                Eliminado = false
            };

            const string consulta = @"
                INSERT INTO cotizaciones (
                    numero_folio, id_cliente, radio_m, longitud_m, tipo_fondo,
                    diametro_m, volumen_m3, litros_tanque, perimetro_m, area_lamina_m2,
                    tipo_acero, tiene_agitacion, eliminado
                )
                VALUES (
                    @numero_folio, @id_cliente, @radio_m, @longitud_m, @tipo_fondo,
                    @diametro_m, @volumen_m3, @litros_tanque, @perimetro_m, @area_lamina_m2,
                    @tipo_acero, @tiene_agitacion, FALSE
                )
                RETURNING id_cotizacion, precio_base, precio_final, fecha_creacion, cotizacion_aprobada;";

            using var comando = new NpgsqlCommand(consulta, conexion);
            comando.Parameters.AddWithValue("numero_folio", nueva.NumeroFolio);

            object valorCliente = (datos.IdCliente == null || datos.IdCliente == 0)
                ? DBNull.Value
                : datos.IdCliente;
            var parametroCliente = comando.Parameters.AddWithValue("id_cliente", valorCliente);
            parametroCliente.NpgsqlDbType = NpgsqlDbType.Integer;

            comando.Parameters.AddWithValue("radio_m", nueva.RadioM);
            comando.Parameters.AddWithValue("longitud_m", nueva.LongitudM);
            comando.Parameters.AddWithValue("tipo_fondo", nueva.TipoFondo);
            comando.Parameters.AddWithValue("diametro_m", nueva.DiametroM);
            comando.Parameters.AddWithValue("volumen_m3", nueva.VolumenM3);
            comando.Parameters.AddWithValue("litros_tanque", nueva.LitrosTanque);
            comando.Parameters.AddWithValue("perimetro_m", nueva.PerimetroM);
            comando.Parameters.AddWithValue("area_lamina_m2", nueva.AreaLaminaM2);
            comando.Parameters.AddWithValue("tipo_acero", nueva.TipoAcero!);
            comando.Parameters.AddWithValue("tiene_agitacion", nueva.TieneAgitacion);

            using var lector = comando.ExecuteReader();
            if (lector.Read())
            {
                nueva.IdCotizacion = lector.GetInt32(0);
                nueva.PrecioBase = lector.GetDecimal(1);
                nueva.PrecioFinal = lector.GetDecimal(2);
                nueva.FechaCreacion = lector.GetDateTime(3);
                nueva.CotizacionAprobada = lector.GetBoolean(4);
            }

            return nueva;
        }
    }
}
