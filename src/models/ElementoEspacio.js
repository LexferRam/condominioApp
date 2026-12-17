import mongoose from 'mongoose';

const ElementoEspacioSchema = new mongoose.Schema(
  {
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    id_espacio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Espacio',
      required: true,
      index: true,
    },
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true, default: '' },
    capacidad_maxima: { type: Number, default: null, min: 1 },
    estatus: {
      type: String,
      enum: ['ACTIVO', 'MANTENIMIENTO', 'INACTIVO'],
      default: 'ACTIVO',
    },
    orden: { type: Number, default: 0 },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'elementos_espacio',
  }
);

ElementoEspacioSchema.index({ id_espacio: 1, estatus: 1, orden: 1 });

export default mongoose.models.ElementoEspacio ||
  mongoose.model('ElementoEspacio', ElementoEspacioSchema);
