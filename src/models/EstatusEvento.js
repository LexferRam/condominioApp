import mongoose from 'mongoose';

/**
 * Catálogo de estatus de eventos/anuncios (IMPORTANTE, VIGENTE, CONFIRMADO, etc.).
 */
const EstatusEventoSchema = new mongoose.Schema(
  {
    id_estatus_evento: {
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
    collection: 'estatus_eventos',
  }
);

export default mongoose.models.EstatusEvento ||
  mongoose.model('EstatusEvento', EstatusEventoSchema);
