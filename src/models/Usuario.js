import mongoose from 'mongoose';

const UsuarioSchema = new mongoose.Schema(
  {
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    nombres: { type: String, required: true, trim: true },
    apellidos: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    telefono: { type: String, trim: true, default: '' },
    password: { type: String, required: true },
    id_rol: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Rol',
      required: true,
    },
    estatus: { type: String, enum: ['ACTIVO', 'INACTIVO', 'BLOQUEADO'], default: 'ACTIVO' },
    cambio_pass: { type: Boolean, default: false },
    fecha_estatus: { type: Date, default: Date.now },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'usuarios',
  }
);

export default mongoose.models.Usuario || mongoose.model('Usuario', UsuarioSchema);
