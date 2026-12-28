import mongoose from 'mongoose';

/**
 * Opción de menú del Sidebar relacionada con la entidad Rol (N:M).
 */
const OpcionMenuSchema = new mongoose.Schema(
  {
    codigo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    nombre: { type: String, required: true, trim: true },
    ruta: { type: String, trim: true, default: '' },
    icono: { type: String, trim: true, default: 'default' },
    id_padre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OpcionMenu',
      default: null,
      index: true,
    },
    orden: { type: Number, default: 0 },
    coincidencia_ruta: {
      type: String,
      enum: ['EXACT', 'PREFIX'],
      default: 'EXACT',
    },
    roles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Rol',
        index: true,
      },
    ],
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
    collection: 'opciones_menu',
  }
);

OpcionMenuSchema.index({ estatus: 1, orden: 1 });

export default mongoose.models.OpcionMenu || mongoose.model('OpcionMenu', OpcionMenuSchema);
