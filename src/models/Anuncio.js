import mongoose from 'mongoose';

/**
 * Anuncios y eventos de la cartelera digital vinculados a TipoAnuncio, EstatusEvento y Usuario.
 */
const AnuncioSchema = new mongoose.Schema(
  {
    id_anuncio: {
      type: mongoose.Schema.Types.ObjectId,
      default: function () {
        return this._id || new mongoose.Types.ObjectId();
      },
      unique: true,
      index: true,
    },
    id_tipo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TipoAnuncio',
      required: true,
      index: true,
    },
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true, default: '' },
    lugar_evento: { type: String, trim: true, default: '' },
    fecha_evento: { type: Date, default: null },
    horario_evento: { type: String, trim: true, default: '' },
    estatus_evento: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EstatusEvento',
      required: true,
      index: true,
    },
    fecha_inicio_anuncio: { type: Date, required: true },
    fecha_fin_anuncio: { type: Date, required: true },
    id_usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true,
    },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'anuncios',
  }
);

AnuncioSchema.index({ id_tipo: 1, estatus_evento: 1 });
AnuncioSchema.index({ fecha_inicio_anuncio: 1, fecha_fin_anuncio: 1 });

export default mongoose.models.Anuncio || mongoose.model('Anuncio', AnuncioSchema);
