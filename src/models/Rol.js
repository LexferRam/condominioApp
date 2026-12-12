import mongoose from 'mongoose';

const RolSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    estatus: { type: String, enum: ['ACTIVO', 'INACTIVO'], default: 'ACTIVO' },
  },
  {
    timestamps: true,
    collection: 'roles',
  }
);

export default mongoose.models.Rol || mongoose.model('Rol', RolSchema);
