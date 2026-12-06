using System;
using System.Linq;
using System.Text.Json;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Evaluación geométrica completa, costeo de lámina/materiales y persistencia de nuevos cálculos.
    /// </summary>
    public partial class CalculoTanqueService
    {
        public CalculoTanque Guardar(CalculoTanqueRequestDTO datos)
        {
            if (datos.LongitudM <= 0)
                throw new ArgumentException("La longitud/altura del tanque (longitud_m) debe ser mayor a cero.");

            string modo = datos.ModoCalculo == ParametrosCalculoTanque.ModoPorCapacidad
                ? ParametrosCalculoTanque.ModoPorCapacidad
                : ParametrosCalculoTanque.ModoPorMedidas;
            double longitud = (double)datos.LongitudM;
            double radio;

            decimal litrosDeseados = Math.Round(datos.LitrosDeseados ?? 0m, 2);
            if (modo == ParametrosCalculoTanque.ModoPorCapacidad)
            {
                if (litrosDeseados <= 0)
                    throw new ArgumentException("Ingresa los litros deseados mayores a cero.");
                double volumenDeseadoM3 = (double)litrosDeseados / ParametrosCalculoTanque.LitrosPorMetroCubico;
                radio = Math.Sqrt(volumenDeseadoM3 / (Math.PI * longitud));
            }
            else
            {
                if (datos.RadioM <= 0)
                    throw new ArgumentException("El radio del tanque (radio_m) debe ser mayor a cero.");
                radio = (double)datos.RadioM;
            }

            string? fondoNormalizado = NormalizarTipoFondo(datos.TipoFondo);
            if (fondoNormalizado == null)
                throw new ArgumentException("Selecciona un tipo de fondo válido: Plano, Cónico o Toriesférico.");

            string? hojaNormalizada = NormalizarMedidaHoja(datos.MedidaHoja);
            if (hojaNormalizada == null)
                throw new ArgumentException("Selecciona una medida de hoja comercial válida: 1.22x2.44, 1.22x3.05 o 1.52x3.05.");

            double diametro = 2.0 * radio;
            double volumenCilindro = Math.PI * radio * radio * longitud;
            double volumenFondo = CalcularVolumenFondoM3(fondoNormalizado, radio, diametro);
            double volumenTotal = volumenCilindro + volumenFondo;
            double litrosTotales = volumenTotal * ParametrosCalculoTanque.LitrosPorMetroCubico;
            double perimetro = Math.PI * diametro;
            double areaLamina = perimetro * longitud;
            double areaHoja = AreasHojasComerciales[hojaNormalizada];
            int cantidadHojas = Math.Max(1, (int)Math.Ceiling(areaLamina / areaHoja));

            var materialesLimpios = LimpiarMateriales(datos.MaterialesJson, cantidadHojas);

            var itemLamina = materialesLimpios.FirstOrDefault(
                m => m.Clave == ParametrosCalculoTanque.ClaveLaminaInoxidable);
            decimal precioHoja = itemLamina != null
                ? itemLamina.PrecioUnitario
                : Math.Max(0m, Math.Round(datos.PrecioHoja ?? 0m, 2));
            decimal costoTotalLamina = itemLamina != null
                ? itemLamina.Subtotal
                : Math.Round(cantidadHojas * precioHoja, 2);
            decimal costoTotalMateriales = materialesLimpios.Sum(m => m.Subtotal);

            int? idClienteLimpio = (datos.IdCliente == null || datos.IdCliente <= 0) ? null : datos.IdCliente;
            string? notasLimpias = string.IsNullOrWhiteSpace(datos.Notas) ? null : datos.Notas.Trim();
            string? referenciaLimpia = string.IsNullOrWhiteSpace(datos.NombreReferencia) ? null : datos.NombreReferencia.Trim();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var transaccion = conexion.BeginTransaction();
            int folioDisponible = ObtenerMenorFolioDisponible(conexion);

            var nuevo = new CalculoTanque
            {
                NumeroFolio = folioDisponible,
                IdCliente = idClienteLimpio,
                NombreReferencia = referenciaLimpia,
                ModoCalculo = modo,
                LitrosDeseados = litrosDeseados,
                RadioM = Math.Round((decimal)radio, 4),
                LongitudM = Math.Round(datos.LongitudM, 4),
                TipoFondo = fondoNormalizado,
                DiametroM = Math.Round((decimal)diametro, 4),
                VolumenCilindroM3 = Math.Round((decimal)volumenCilindro, 4),
                VolumenFondoM3 = Math.Round((decimal)volumenFondo, 4),
                VolumenTotalM3 = Math.Round((decimal)volumenTotal, 4),
                VolumenM3 = Math.Round((decimal)volumenTotal, 4),
                LitrosTanque = Math.Round((decimal)litrosTotales, 2),
                PerimetroM = Math.Round((decimal)perimetro, 4),
                AreaLaminaM2 = Math.Round((decimal)areaLamina, 4),
                MedidaHoja = hojaNormalizada,
                CantidadHojas = cantidadHojas,
                PrecioHoja = precioHoja,
                CostoTotalLamina = costoTotalLamina,
                MaterialesJson = materialesLimpios,
                CostoTotalMateriales = costoTotalMateriales,
                Notas = notasLimpias,
                Eliminado = false
            };

            string jsonMateriales = JsonSerializer.Serialize(nuevo.MaterialesJson);

            using (var comando = new NpgsqlCommand(@"
                INSERT INTO calculos_tanques (
                    numero_folio, id_cliente, nombre_referencia, modo_calculo, litros_deseados,
                    radio_m, longitud_m, tipo_fondo,
                    diametro_m, volumen_cilindro_m3, volumen_fondo_m3, volumen_total_m3, volumen_m3,
                    litros_tanque, perimetro_m, area_lamina_m2,
                    medida_hoja, cantidad_hojas, precio_hoja, costo_total_lamina,
                    materiales_json, costo_total_materiales, notas, eliminado
                )
                VALUES (
                    @numero_folio, @id_cliente, @nombre_referencia, @modo_calculo, @litros_deseados,
                    @radio_m, @longitud_m, @tipo_fondo,
                    @diametro_m, @volumen_cilindro_m3, @volumen_fondo_m3, @volumen_total_m3, @volumen_m3,
                    @litros_tanque, @perimetro_m, @area_lamina_m2,
                    @medida_hoja, @cantidad_hojas, @precio_hoja, @costo_total_lamina,
                    @materiales_json, @costo_total_materiales, @notas, FALSE
                )
                RETURNING id_calculo, fecha_creacion;", conexion, transaccion))
            {
                comando.Parameters.AddWithValue("numero_folio", nuevo.NumeroFolio);

                var paramCliente = comando.Parameters.AddWithValue("id_cliente", (object?)nuevo.IdCliente ?? DBNull.Value);
                paramCliente.NpgsqlDbType = NpgsqlDbType.Integer;

                comando.Parameters.AddWithValue("nombre_referencia", (object?)nuevo.NombreReferencia ?? DBNull.Value);
                comando.Parameters.AddWithValue("modo_calculo", nuevo.ModoCalculo);
                comando.Parameters.AddWithValue("litros_deseados", nuevo.LitrosDeseados);
                comando.Parameters.AddWithValue("radio_m", nuevo.RadioM);
                comando.Parameters.AddWithValue("longitud_m", nuevo.LongitudM);
                comando.Parameters.AddWithValue("tipo_fondo", nuevo.TipoFondo);
                comando.Parameters.AddWithValue("diametro_m", nuevo.DiametroM);
                comando.Parameters.AddWithValue("volumen_cilindro_m3", nuevo.VolumenCilindroM3);
                comando.Parameters.AddWithValue("volumen_fondo_m3", nuevo.VolumenFondoM3);
                comando.Parameters.AddWithValue("volumen_total_m3", nuevo.VolumenTotalM3);
                comando.Parameters.AddWithValue("volumen_m3", nuevo.VolumenM3);
                comando.Parameters.AddWithValue("litros_tanque", nuevo.LitrosTanque);
                comando.Parameters.AddWithValue("perimetro_m", nuevo.PerimetroM);
                comando.Parameters.AddWithValue("area_lamina_m2", nuevo.AreaLaminaM2);
                comando.Parameters.AddWithValue("medida_hoja", nuevo.MedidaHoja);
                comando.Parameters.AddWithValue("cantidad_hojas", nuevo.CantidadHojas);
                comando.Parameters.AddWithValue("precio_hoja", nuevo.PrecioHoja);
                comando.Parameters.AddWithValue("costo_total_lamina", nuevo.CostoTotalLamina);

                var paramJson = comando.Parameters.AddWithValue("materiales_json", jsonMateriales);
                paramJson.NpgsqlDbType = NpgsqlDbType.Jsonb;

                comando.Parameters.AddWithValue("costo_total_materiales", nuevo.CostoTotalMateriales);
                comando.Parameters.AddWithValue("notas", (object?)nuevo.Notas ?? DBNull.Value);

                using var lector = comando.ExecuteReader();
                if (lector.Read())
                {
                    nuevo.IdCalculo = lector.GetInt32(0);
                    nuevo.FechaCreacion = lector.GetDateTime(1);
                }
            }

            if (nuevo.IdCliente != null)
            {
                using var cmdCliente = new NpgsqlCommand(
                    "SELECT nombre_cliente FROM clientes WHERE id_cliente = @id_cliente;", conexion, transaccion);
                cmdCliente.Parameters.AddWithValue("id_cliente", nuevo.IdCliente.Value);
                nuevo.NombreCliente = cmdCliente.ExecuteScalar() as string;
            }

            transaccion.Commit();
            return nuevo;
        }
    }
}
