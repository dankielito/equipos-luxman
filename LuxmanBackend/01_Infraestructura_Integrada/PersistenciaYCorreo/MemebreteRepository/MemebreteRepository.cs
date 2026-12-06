using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using MongoDB.Bson;
using MongoDB.Driver;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Repositorio MongoDB 7 para almacenar y consultar cotizaciones PDF con membrete.
    /// Contiene constructor, migración de esquema heredado, folios consecutivos y consultas activas.
    /// </summary>
    public partial class MemebreteRepository
    {
        public const string NombreColeccion = ParametrosMemebreteRepo.NombreColeccion;
        private readonly IMongoCollection<MemebretePdf> coleccion;
        private readonly IMongoCollection<BsonDocument> coleccionCruda;
        private bool esquemaMigrado;

        private static readonly ProjectionDefinition<MemebretePdf, MemebreteResumen> ProyeccionResumen =
            Builders<MemebretePdf>.Projection.Expression(doc => new MemebreteResumen
            {
                IdDocumento = doc.IdDocumento!,
                NumeroFolio = doc.NumeroFolio,
                FechaCreacion = doc.FechaCreacion,
                NombreCliente = doc.NombreCliente,
                Eliminado = doc.Eliminado
            });

        public MemebreteRepository(IConfiguration configuracion)
        {
            string cadena = configuracion.GetConnectionString("MongoDb") ?? ParametrosMemebreteRepo.CadenaMongoPorDefecto;
            string nombreBd = configuracion[ParametrosMemebreteRepo.ClaveConfigBaseDatosMongo] ?? ParametrosMemebreteRepo.BaseDatosMongoPorDefecto;

            var baseDatos = new MongoClient(cadena).GetDatabase(nombreBd);
            coleccion = baseDatos.GetCollection<MemebretePdf>(NombreColeccion);
            coleccionCruda = baseDatos.GetCollection<BsonDocument>(NombreColeccion);
        }

        private async Task AsegurarEsquemaAsync()
        {
            if (esquemaMigrado) return;
            try
            {
                var filtroAntiguo = Builders<BsonDocument>.Filter.Or(
                    Builders<BsonDocument>.Filter.Exists(ParametrosMemebreteRepo.CampoAntiguoFecha),
                    Builders<BsonDocument>.Filter.Exists(ParametrosMemebreteRepo.CampoAntiguoCliente),
                    Builders<BsonDocument>.Filter.Exists(ParametrosMemebreteRepo.CampoAntiguoArchivo),
                    Builders<BsonDocument>.Filter.Exists(ParametrosMemebreteRepo.CampoAntiguoTexto),
                    Builders<BsonDocument>.Filter.Exists(ParametrosMemebreteRepo.CampoAntiguoEliminado));

                var renombrar = Builders<BsonDocument>.Update
                    .Rename(ParametrosMemebreteRepo.CampoAntiguoFecha, ParametrosMemebreteRepo.CampoNuevoFecha)
                    .Rename(ParametrosMemebreteRepo.CampoAntiguoCliente, ParametrosMemebreteRepo.CampoNuevoCliente)
                    .Rename(ParametrosMemebreteRepo.CampoAntiguoArchivo, ParametrosMemebreteRepo.CampoNuevoArchivo)
                    .Rename(ParametrosMemebreteRepo.CampoAntiguoTexto, ParametrosMemebreteRepo.CampoNuevoTexto)
                    .Rename(ParametrosMemebreteRepo.CampoAntiguoEliminado, ParametrosMemebreteRepo.CampoNuevoEliminado);

                await coleccionCruda.UpdateManyAsync(filtroAntiguo, renombrar);

                var sinFolio = await coleccion
                    .Find(doc => !doc.Eliminado && doc.NumeroFolio <= 0)
                    .SortBy(doc => doc.FechaCreacion)
                    .Project(doc => doc.IdDocumento)
                    .ToListAsync();

                foreach (string? idDoc in sinFolio)
                {
                    if (string.IsNullOrEmpty(idDoc)) continue;
                    int libre = await ObtenerMenorFolioDisponibleInternoAsync();
                    var act = Builders<MemebretePdf>.Update.Set(d => d.NumeroFolio, libre);
                    await coleccion.UpdateOneAsync(d => d.IdDocumento == idDoc, act);
                }

                esquemaMigrado = true;
            }
            catch
            {
                // Reintentará en la siguiente operación si MongoDB aún está iniciando
            }
        }

        private async Task<int> ObtenerMenorFolioDisponibleInternoAsync()
        {
            var ocupados = await coleccion
                .Find(doc => !doc.Eliminado && doc.NumeroFolio > 0)
                .Project(doc => doc.NumeroFolio)
                .ToListAsync();

            return CalculoTanqueService.CalcularMenorEnteroDisponible(ocupados);
        }

        public async Task<int> ObtenerMenorFolioDisponibleAsync()
        {
            await AsegurarEsquemaAsync();
            return await ObtenerMenorFolioDisponibleInternoAsync();
        }

        public async Task<MemebretePdf> GuardarAsync(MemebretePdf documento)
        {
            await AsegurarEsquemaAsync();
            if (documento.NumeroFolio <= 0)
                documento.NumeroFolio = await ObtenerMenorFolioDisponibleInternoAsync();
            await coleccion.InsertOneAsync(documento);
            return documento;
        }

        public async Task<MemebretePdf?> ObtenerAsync(string id_documento)
        {
            await AsegurarEsquemaAsync();
            return await coleccion.Find(doc => doc.IdDocumento == id_documento).FirstOrDefaultAsync();
        }

        public async Task<List<MemebreteResumen>> ListarAsync()
        {
            await AsegurarEsquemaAsync();
            return await coleccion.Find(doc => !doc.Eliminado)
                .SortBy(doc => doc.NumeroFolio).ThenByDescending(doc => doc.FechaCreacion)
                .Project(ProyeccionResumen).ToListAsync();
        }
    }
}
