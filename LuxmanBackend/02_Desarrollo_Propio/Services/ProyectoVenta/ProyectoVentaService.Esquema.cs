using System;
using System.Collections.Generic;
using Npgsql;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Migración idempotente del esquema PostgreSQL de proyectos_venta y asignación retroactiva de folios.
    /// </summary>
    public partial class ProyectoVentaService
    {
        // ejecuta la migracion segura de clientes y proyectos_venta al iniciar o consultar
        public void AsegurarEsquemaInicial()
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);
        }

        public static void AsegurarTabla(NpgsqlConnection conexion)
        {
            ClienteService.AsegurarTablaYSemilla(conexion);

            using (var comando = new NpgsqlCommand(@"
                CREATE TABLE IF NOT EXISTS solicitudes_contacto (
                    id_solicitud     SERIAL PRIMARY KEY,
                    folio            VARCHAR(30),
                    nombre           VARCHAR(150) NOT NULL,
                    empresa          VARCHAR(150),
                    correo           VARCHAR(150) NOT NULL,
                    telefono         VARCHAR(30) NOT NULL,
                    sector           VARCHAR(60),
                    tipo_equipo      VARCHAR(100),
                    mensaje          TEXT,
                    estado_solicitud VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
                    atendida         BOOLEAN DEFAULT FALSE,
                    fecha_creacion   TIMESTAMP DEFAULT NOW()
                );

                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS folio VARCHAR(30);
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS sector VARCHAR(60);
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS estado_solicitud VARCHAR(20) DEFAULT 'PENDIENTE';
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS correo_cotizacion_enviado BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS fecha_correo_cotizacion TIMESTAMPTZ;
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS id_pdf_cotizacion VARCHAR(64);
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS eliminada BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS fecha_eliminacion TIMESTAMPTZ;
                CREATE INDEX IF NOT EXISTS idx_solicitudes_contacto_folio ON solicitudes_contacto(folio);

                CREATE TABLE IF NOT EXISTS proyectos_venta (
                    id_proyecto               SERIAL PRIMARY KEY,
                    numero_folio              INTEGER NOT NULL DEFAULT 1,
                    folio                     VARCHAR(30),
                    id_cliente                INTEGER REFERENCES clientes(id_cliente) ON DELETE SET NULL,
                    id_solicitud              INTEGER REFERENCES solicitudes_contacto(id_solicitud) ON DELETE SET NULL,
                    id_calculo                INTEGER,
                    nombre_proyecto           VARCHAR(200) NOT NULL,
                    sector                    VARCHAR(60) NOT NULL DEFAULT 'Otro',
                    monto_cotizado            NUMERIC(14,2) NOT NULL DEFAULT 0,
                    porcentaje_anticipo       NUMERIC(5,2) NOT NULL DEFAULT 0,
                    monto_anticipo            NUMERIC(14,2) NOT NULL DEFAULT 0,
                    rfc_facturacion           VARCHAR(20),
                    razon_social_facturacion  VARCHAR(200),
                    uso_cfdi                  VARCHAR(120),
                    regimen_fiscal            VARCHAR(140),
                    metodo_pago               VARCHAR(80),
                    forma_pago                VARCHAR(100),
                    subtotal_factura          NUMERIC(14,2) NOT NULL DEFAULT 0,
                    iva_factura               NUMERIC(14,2) NOT NULL DEFAULT 0,
                    total_factura             NUMERIC(14,2) NOT NULL DEFAULT 0,
                    estado_facturacion        VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
                    folio_factura             VARCHAR(30),
                    fecha_facturacion         TIMESTAMP,
                    estado_venta              VARCHAR(20) NOT NULL DEFAULT 'COTIZADO',
                    etapa_fabricacion         VARCHAR(80) NOT NULL DEFAULT 'Cotizado',
                    fecha_compromiso_entrega  DATE,
                    fecha_creacion            TIMESTAMP DEFAULT NOW(),
                    fecha_cierre              TIMESTAMP,
                    eliminado                 BOOLEAN NOT NULL DEFAULT FALSE
                );

                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS numero_folio INTEGER DEFAULT 1;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS folio VARCHAR(30);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS id_cliente INTEGER;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS id_solicitud INTEGER;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS id_calculo INTEGER;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS nombre_proyecto VARCHAR(200) DEFAULT '';
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS sector VARCHAR(60) DEFAULT 'Otro';
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS monto_cotizado NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS porcentaje_anticipo NUMERIC(5,2) DEFAULT 0;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS monto_anticipo NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS rfc_facturacion VARCHAR(20);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS razon_social_facturacion VARCHAR(200);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS uso_cfdi VARCHAR(120);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS regimen_fiscal VARCHAR(140);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS metodo_pago VARCHAR(80);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS forma_pago VARCHAR(100);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS subtotal_factura NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS iva_factura NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS total_factura NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS estado_facturacion VARCHAR(30) DEFAULT 'PENDIENTE';
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS folio_factura VARCHAR(30);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS fecha_facturacion TIMESTAMP;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS estado_venta VARCHAR(20) DEFAULT 'COTIZADO';
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS etapa_fabricacion VARCHAR(80) DEFAULT 'Cotizado';
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS acta_entrega_generada BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS fecha_acta_entrega TIMESTAMPTZ;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS nombre_receptor_acta VARCHAR(150);
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS fecha_compromiso_entrega DATE;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS fecha_creacion TIMESTAMP DEFAULT NOW();
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS fecha_cierre TIMESTAMP;
                ALTER TABLE proyectos_venta ADD COLUMN IF NOT EXISTS eliminado BOOLEAN DEFAULT FALSE;
                CREATE INDEX IF NOT EXISTS idx_proyectos_venta_folio ON proyectos_venta(folio);

                UPDATE proyectos_venta SET numero_folio = id_proyecto WHERE numero_folio IS NULL OR numero_folio <= 0;
                UPDATE proyectos_venta SET eliminado = FALSE WHERE eliminado IS NULL;
                UPDATE proyectos_venta SET estado_facturacion = 'PENDIENTE' WHERE estado_facturacion IS NULL OR TRIM(estado_facturacion) = '';
                UPDATE proyectos_venta SET subtotal_factura = 0 WHERE subtotal_factura IS NULL;
                UPDATE proyectos_venta SET iva_factura = 0 WHERE iva_factura IS NULL;
                UPDATE proyectos_venta SET total_factura = 0 WHERE total_factura IS NULL;

                -- proyectos historicos que ya estan en etapa 5 (Entregado) conservan acta_entrega_generada = TRUE
                UPDATE proyectos_venta
                SET acta_entrega_generada = TRUE
                WHERE etapa_fabricacion = 'Entregado'
                  AND NOT COALESCE(acta_entrega_generada, FALSE);

                UPDATE proyectos_venta
                SET folio = 'LUX-' || EXTRACT(YEAR FROM COALESCE(fecha_creacion, NOW()))::int || '-' || LPAD(GREATEST(COALESCE(numero_folio, id_proyecto), 1)::text, 3, '0')
                WHERE folio IS NULL OR TRIM(folio) = '';

                UPDATE solicitudes_contacto sc
                SET folio = pv.folio
                FROM proyectos_venta pv
                WHERE pv.id_solicitud = sc.id_solicitud
                  AND NOT COALESCE(pv.eliminado, FALSE)
                  AND (sc.folio IS NULL OR TRIM(sc.folio) = '')
                  AND pv.folio IS NOT NULL;", conexion))
            {
                comando.ExecuteNonQuery();
            }

            // si existen solicitudes historicas previas sin folio asignado, les genera uno consecutivo unico
            var idsSinFolio = new List<(int Id, DateTime Fecha)>();
            using (var cmdPendientes = new NpgsqlCommand(@"
                SELECT id_solicitud, COALESCE(fecha_creacion, NOW())
                FROM solicitudes_contacto
                WHERE folio IS NULL OR TRIM(folio) = ''
                ORDER BY id_solicitud ASC;", conexion))
            using (var lector = cmdPendientes.ExecuteReader())
            {
                while (lector.Read())
                {
                    idsSinFolio.Add((lector.GetInt32(0), lector.GetDateTime(1)));
                }
            }

            foreach (var item in idsSinFolio)
            {
                var (_, nuevoFolio) = ObtenerSiguienteFolioConsecutivoGlobal(conexion, item.Fecha);
                using var cmdAsig = new NpgsqlCommand(
                    "UPDATE solicitudes_contacto SET folio = @folio WHERE id_solicitud = @id;",
                    conexion);
                cmdAsig.Parameters.AddWithValue("folio", nuevoFolio);
                cmdAsig.Parameters.AddWithValue("id", item.Id);
                cmdAsig.ExecuteNonQuery();
            }
        }
    }
}
