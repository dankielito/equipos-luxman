using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Intérprete del texto redactado en el asistente de cotizaciones con membrete.
    /// Extrae destinatario, línea de atención y cuerpo estructurado sin duplicar encabezados.
    /// </summary>
    public static partial class TextoCotizacionParser
    {
        public record Resultado(string NombreCliente, List<string> Encabezado, List<string> Cuerpo);
        public record Correccion(bool Aplicada, string TextoNuevo, string Mensaje);

        // separa el nombre del cliente, la linea de atencion y el resto del cuerpo
        public static Resultado Parsear(string texto)
        {
            var lineas = (texto ?? "")
                .Replace("\r\n", "\n").Replace('\r', '\n')
                .Split('\n')
                .Select(linea => linea.TrimEnd())
                .ToList();

            while (lineas.Count > 0 && string.IsNullOrWhiteSpace(lineas[0]))
                lineas.RemoveAt(0);

            string nombreCliente = ParametrosParserCotizacion.NombreClientePorDefecto;
            if (lineas.Count > 0 && !ParametrosParserCotizacion.ExpresionNoEsNombre.IsMatch(lineas[0]))
            {
                nombreCliente = ParametrosParserCotizacion.ExpresionPrefijoCliente.Replace(lineas[0].Trim(), "").Trim();
                if (nombreCliente.Length == 0) nombreCliente = ParametrosParserCotizacion.NombreClientePorDefecto;
                lineas.RemoveAt(0);
            }

            var encabezado = new List<string>();
            while (lineas.Count > 0 && ParametrosParserCotizacion.ExpresionAtencion.IsMatch(lineas[0]))
            {
                encabezado.Add(lineas[0].Trim());
                lineas.RemoveAt(0);
            }

            while (lineas.Count > 0 && string.IsNullOrWhiteSpace(lineas[0]))
                lineas.RemoveAt(0);
            while (lineas.Count > 0 && string.IsNullOrWhiteSpace(lineas[^1]))
                lineas.RemoveAt(lineas.Count - 1);

            return new Resultado(nombreCliente, encabezado, lineas);
        }

        public static string ExtraerValorAtencion(string linea)
        {
            if (string.IsNullOrWhiteSpace(linea)) return "";
            return ParametrosParserCotizacion.ExpresionAtencion.Replace(linea.Trim(), "").Trim();
        }

        // integra los campos estructurados Para (cliente) y Atencion con el cuerpo redactado sin duplicar encabezados
        public static string ComponerTextoCanonico(string mensajeCuerpo, string? nombreClienteExplicito, string? atencionExplicita)
        {
            string clienteLimpio = ParametrosParserCotizacion.ExpresionPrefijoCliente.Replace((nombreClienteExplicito ?? "").Trim(), "").Trim();
            string atencionLimpia = ExtraerValorAtencion(atencionExplicita ?? "");

            if (string.IsNullOrWhiteSpace(clienteLimpio) && string.IsNullOrWhiteSpace(atencionLimpia))
                return mensajeCuerpo ?? "";

            var lineas = (mensajeCuerpo ?? "")
                .Replace("\r\n", "\n").Replace('\r', '\n')
                .Split('\n')
                .Select(l => l.TrimEnd())
                .ToList();

            while (lineas.Count > 0 && string.IsNullOrWhiteSpace(lineas[0]))
                lineas.RemoveAt(0);

            if (!string.IsNullOrWhiteSpace(clienteLimpio))
            {
                if (lineas.Count > 0)
                {
                    string primera = lineas[0].Trim();
                    string primeraSinPrefijo = ParametrosParserCotizacion.ExpresionPrefijoCliente.Replace(primera, "").Trim();
                    bool tienePrefijoDestinatario = ParametrosParserCotizacion.ExpresionPrefijoCliente.IsMatch(primera);
                    bool coincideCliente = string.Equals(
                        QuitarAcentos(primeraSinPrefijo),
                        QuitarAcentos(clienteLimpio),
                        StringComparison.Ordinal);

                    if (tienePrefijoDestinatario || coincideCliente)
                        lineas.RemoveAt(0);
                }
            }
            else if (lineas.Count > 0 &&
                     !ParametrosParserCotizacion.ExpresionNoEsNombre.IsMatch(lineas[0]) &&
                     !ParametrosParserCotizacion.ExpresionAtencion.IsMatch(lineas[0]))
            {
                clienteLimpio = ParametrosParserCotizacion.ExpresionPrefijoCliente.Replace(lineas[0].Trim(), "").Trim();
                lineas.RemoveAt(0);
            }

            if (string.IsNullOrWhiteSpace(clienteLimpio))
                clienteLimpio = ParametrosParserCotizacion.NombreClientePorDefecto;

            string atencionEnTexto = "";
            while (lineas.Count > 0 && ParametrosParserCotizacion.ExpresionAtencion.IsMatch(lineas[0]))
            {
                if (string.IsNullOrWhiteSpace(atencionEnTexto))
                    atencionEnTexto = ExtraerValorAtencion(lineas[0]);
                lineas.RemoveAt(0);
            }

            string atencionFinal = !string.IsNullOrWhiteSpace(atencionLimpia) ? atencionLimpia : atencionEnTexto;

            while (lineas.Count > 0 && string.IsNullOrWhiteSpace(lineas[0]))
                lineas.RemoveAt(0);

            var constructor = new StringBuilder();
            constructor.Append(ParametrosParserCotizacion.PrefijoCanonicoCliente).Append(clienteLimpio).Append('\n');
            if (!string.IsNullOrWhiteSpace(atencionFinal))
                constructor.Append(ParametrosParserCotizacion.PrefijoCanonicoAtencion).Append(atencionFinal).Append('\n');
            constructor.Append('\n');
            constructor.Append(string.Join("\n", lineas));

            return constructor.ToString();
        }

        public static string SincronizarEncabezado(string textoActual, string? nombreClienteExplicito, string? atencionExplicita)
        {
            var actual = Parsear(textoActual);
            string clienteFinal = !string.IsNullOrWhiteSpace(nombreClienteExplicito)
                ? ParametrosParserCotizacion.ExpresionPrefijoCliente.Replace(nombreClienteExplicito.Trim(), "").Trim()
                : actual.NombreCliente;

            string atencionActual = actual.Encabezado.Count > 0 ? ExtraerValorAtencion(actual.Encabezado[0]) : "";
            string atencionFinal = atencionExplicita != null
                ? ExtraerValorAtencion(atencionExplicita)
                : atencionActual;

            var constructor = new StringBuilder();
            constructor.Append(ParametrosParserCotizacion.PrefijoCanonicoCliente).Append(clienteFinal).Append('\n');
            if (!string.IsNullOrWhiteSpace(atencionFinal))
                constructor.Append(ParametrosParserCotizacion.PrefijoCanonicoAtencion).Append(atencionFinal).Append('\n');
            constructor.Append('\n');
            constructor.Append(string.Join("\n", actual.Cuerpo));
            return constructor.ToString();
        }
    }
}
