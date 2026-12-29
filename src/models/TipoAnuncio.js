import mongoose from 'mongoose';

/**
 * Catálogo de tipos de anuncio (COMUNICADOS, EVENTOS, JORNADAS, etc.).
 */
const TipoAnuncioSchema = new mongoose.Schema(
  {
    id_tipo: {
      type: mongoose.Schema.Types.ObjectId,
      default: function () {
        return this._id || new mongoose.Types.ObjectId();
      },
      unique: true,
      index: true,
    },
    nombre: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    descripcion: { type: String, trim: true, default: '' },
    estatus: {
      type: String,
      enum: ['ACTIVO', 'INACTIVO'],
      default: 'ACTIVO',
    },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'tipos_anuncio',
  }
);

export default mongoose.models.TipoAnuncio || mongoose.model('TipoAnuncio', TipoAnuncioSchema);
