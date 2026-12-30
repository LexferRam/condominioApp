import mongoose from 'mongoose';

const PropietarioSchema = new mongoose.Schema(
  {
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    id_usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null,
      index: true,
    },
    nombres: { type: String, required: true, trim: true },
    apellidos: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    telefono1: { type: String, trim: true, default: '' },
    telefono2: { type: String, trim: true, default: '' },
    estatus: { type: String, enum: ['ACTIVO', 'INACTIVO'], default: 'ACTIVO' },
    fecha_estatus: { type: Date, default: Date.now },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'propietarios',
  }
);

export default mongoose.models.Propietario || mongoose.model('Propietario', PropietarioSchema);
