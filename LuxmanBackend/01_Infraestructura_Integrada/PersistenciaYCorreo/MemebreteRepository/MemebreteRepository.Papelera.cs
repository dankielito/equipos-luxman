using System.Collections.Generic;
using System.Threading.Tasks;
using MongoDB.Driver;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Operaciones de papelera de reciclaje, restauración con regeneración de folio PDF y borrado permanente.
    /// </summary>
    public partial class MemebreteRepository
    {
        public async Task<bool> MoverAPapeleraAsync(string id_documento)
        {
            await AsegurarEsquemaAsync();
            var actualizacion = Builders<MemebretePdf>.Update.Set(doc => doc.Eliminado, true);
            return (await coleccion.UpdateOneAsync(doc => doc.IdDocumento == id_documento, actualizacion)).ModifiedCount > 0;
        }

        public async Task<List<MemebreteResumen>> ListarPapeleraAsync()
        {
            await AsegurarEsquemaAsync();
            return await coleccion.Find(doc => doc.Eliminado)
                .SortByDescending(doc => doc.FechaCreacion)
                .Project(ProyeccionResumen).ToListAsync();
        }

        public async Task<(bool Exito, int NumeroFolio, bool Reasignado)> RestaurarAsync(
            string id_documento,
            MemebretePdfService servicioPdf)
        {
            await AsegurarEsquemaAsync();
            var actual = await coleccion.Find(doc => doc.IdDocumento == id_documento && doc.Eliminado).FirstOrDefaultAsync();
            if (actual == null) return (false, 0, false);

            bool ocupado = actual.NumeroFolio <= 0 || await coleccion
                .Find(doc => !doc.Eliminado && doc.NumeroFolio == actual.NumeroFolio && doc.IdDocumento != id_documento)
                .AnyAsync();

            int folioFinal = ocupado ? await ObtenerMenorFolioDisponibleInternoAsync() : actual.NumeroFolio;
            var constructorUpdate = Builders<MemebretePdf>.Update
                .Set(doc => doc.Eliminado, false)
                .Set(doc => doc.NumeroFolio, folioFinal);

            if (ocupado && !string.IsNullOrWhiteSpace(actual.TextoOriginal))
            {
                var datosTexto = TextoCotizacionParser.Parsear(actual.TextoOriginal);
                byte[] nuevoArchivo = servicioPdf.Generar(datosTexto, actual.FechaCreacion.ToLocalTime(), folioFinal);
                constructorUpdate = constructorUpdate.Set(doc => doc.ArchivoPdf, nuevoArchivo);
            }

            var resultado = await coleccion.UpdateOneAsync(doc => doc.IdDocumento == id_documento, constructorUpdate);
            return (resultado.ModifiedCount > 0, folioFinal, ocupado);
        }

        public async Task<bool> EliminarPermanenteAsync(string id_documento)
        {
            await AsegurarEsquemaAsync();
            return (await coleccion.DeleteOneAsync(doc => doc.IdDocumento == id_documento)).DeletedCount > 0;
        }
    }
}
