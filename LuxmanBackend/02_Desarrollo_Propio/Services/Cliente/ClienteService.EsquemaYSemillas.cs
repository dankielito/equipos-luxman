using Npgsql;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Creación/migración idempotente de la tabla clientes y aplicación controlada de semillas iniciales.
    /// </summary>
    public partial class ClienteService
    {
        public static void AsegurarTablaYSemilla(NpgsqlConnection conexion)
        {
            using (var crear = new NpgsqlCommand(@"
                CREATE TABLE IF NOT EXISTS clientes (
                    id_cliente      SERIAL PRIMARY KEY,
                    nombre_cliente  VARCHAR(150) NOT NULL,
                    nombre_contacto VARCHAR(200) DEFAULT 'Por definir',
                    sector          VARCHAR(60) NOT NULL DEFAULT 'Otro',
                    rfc_cliente     VARCHAR(20),
                    telefono        VARCHAR(30),
                    correo          VARCHAR(150),
                    tiene_descuento BOOLEAN NOT NULL DEFAULT FALSE,
                    eliminado       BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_alta      TIMESTAMP DEFAULT NOW()
                );

                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS nombre_contacto VARCHAR(200) DEFAULT 'Por definir';
                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS sector VARCHAR(60) DEFAULT 'Otro';
                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS rfc_cliente VARCHAR(20);
                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS telefono VARCHAR(30);
                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS correo VARCHAR(150);
                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS tiene_descuento BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE clientes ADD COLUMN IF NOT EXISTS fecha_alta TIMESTAMP DEFAULT NOW();
                ALTER TABLE clientes ALTER COLUMN telefono TYPE VARCHAR(30);

                UPDATE clientes SET sector = 'Otro' WHERE sector IS NULL OR TRIM(sector) = '';
                UPDATE clientes SET nombre_contacto = 'Por definir' WHERE nombre_contacto IS NULL OR TRIM(nombre_contacto) = '';
                UPDATE clientes SET tiene_descuento = FALSE WHERE tiene_descuento IS NULL;
                UPDATE clientes SET eliminado = FALSE WHERE eliminado IS NULL;

                SELECT setval(
                    pg_get_serial_sequence('clientes', 'id_cliente'),
                    GREATEST(COALESCE((SELECT MAX(id_cliente) FROM clientes), 1), 1),
                    true
                );

                CREATE TABLE IF NOT EXISTS control_semillas (
                    clave          VARCHAR(80) PRIMARY KEY,
                    fecha_aplicada TIMESTAMP DEFAULT NOW()
                );", conexion))
            {
                crear.ExecuteNonQuery();
            }

            bool semillaClientesAplicada;
            using (var verificar = new NpgsqlCommand(
                $"SELECT 1 FROM control_semillas WHERE clave = '{ParametrosClientes.ClaveSemillaClientes}' LIMIT 1;", conexion))
            {
                semillaClientesAplicada = verificar.ExecuteScalar() != null;
            }

            if (!semillaClientesAplicada)
            {
                foreach (var (nombreSemilla, contactoSemilla, sectorSemilla) in ParametrosClientes.ClientesSemilla)
                {
                    using var insertarSemilla = new NpgsqlCommand(@"
                        INSERT INTO clientes (nombre_cliente, nombre_contacto, sector)
                        SELECT @nombre_cliente, @nombre_contacto, @sector
                        WHERE NOT EXISTS (
                            SELECT 1 FROM clientes
                            WHERE LOWER(TRIM(nombre_cliente)) = LOWER(TRIM(@nombre_cliente))
                        );", conexion);
                    insertarSemilla.Parameters.AddWithValue("nombre_cliente", nombreSemilla);
                    insertarSemilla.Parameters.AddWithValue("nombre_contacto", contactoSemilla);
                    insertarSemilla.Parameters.AddWithValue("sector", sectorSemilla);
                    insertarSemilla.ExecuteNonQuery();
                }

                using var registrarSemilla = new NpgsqlCommand(
                    $"INSERT INTO control_semillas (clave) VALUES ('{ParametrosClientes.ClaveSemillaClientes}') ON CONFLICT (clave) DO NOTHING;",
                    conexion);
                registrarSemilla.ExecuteNonQuery();
            }

            bool sectoresSemillaAplicados;
            using (var verificarSec = new NpgsqlCommand(
                $"SELECT 1 FROM control_semillas WHERE clave = '{ParametrosClientes.ClaveSemillaSectores}' LIMIT 1;", conexion))
            {
                sectoresSemillaAplicados = verificarSec.ExecuteScalar() != null;
            }

            if (!sectoresSemillaAplicados)
            {
                using var actualizarSectores = new NpgsqlCommand($@"
                    UPDATE clientes SET sector = 'Cosmética'
                    WHERE LOWER(TRIM(nombre_cliente)) = LOWER('Cosméticos Naturales Ideal SA de CV') AND sector = 'Otro';

                    UPDATE clientes SET sector = 'Química'
                    WHERE LOWER(TRIM(nombre_cliente)) = LOWER('Farbe SA de CV') AND sector = 'Otro';

                    UPDATE clientes SET sector = 'Agroalimentaria'
                    WHERE LOWER(TRIM(nombre_cliente)) LIKE 'lacteos del norte%' AND sector = 'Otro';

                    INSERT INTO control_semillas (clave)
                    VALUES ('{ParametrosClientes.ClaveSemillaSectores}')
                    ON CONFLICT (clave) DO NOTHING;", conexion);
                actualizarSectores.ExecuteNonQuery();
            }

            bool contactosSemillaAplicados;
            using (var verificarContacto = new NpgsqlCommand(
                $"SELECT 1 FROM control_semillas WHERE clave = '{ParametrosClientes.ClaveSemillaContactos}' LIMIT 1;", conexion))
            {
                contactosSemillaAplicados = verificarContacto.ExecuteScalar() != null;
            }

            if (!contactosSemillaAplicados)
            {
                using var actualizarContactos = new NpgsqlCommand($@"
                    UPDATE clientes
                    SET nombre_contacto = @contacto_minerva
                    WHERE (
                        LOWER(TRIM(nombre_cliente)) = LOWER('Cosméticos Naturales Ideal SA de CV')
                        OR nombre_cliente ILIKE '%Cosméticos Naturales%'
                        OR nombre_cliente ILIKE '%Cosmeticos Naturales%'
                    )
                      AND (
                        nombre_contacto IS NULL
                        OR TRIM(nombre_contacto) = ''
                        OR LOWER(TRIM(nombre_contacto)) = 'por definir'
                      );

                    UPDATE clientes
                    SET nombre_contacto = 'Por definir'
                    WHERE nombre_contacto IS NULL OR TRIM(nombre_contacto) = '';

                    INSERT INTO control_semillas (clave)
                    VALUES ('{ParametrosClientes.ClaveSemillaContactos}')
                    ON CONFLICT (clave) DO NOTHING;", conexion);
                actualizarContactos.Parameters.AddWithValue("contacto_minerva", ParametrosClientes.ContactoSemillaMinerva);
                actualizarContactos.ExecuteNonQuery();
            }
        }
    }
}
