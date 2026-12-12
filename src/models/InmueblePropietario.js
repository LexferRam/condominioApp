import mongoose from 'mongoose';

const InmueblePropietarioSchema = new mongoose.Schema(
  {
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    id_propietario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Propietario',
      required: true,
    },
    edificio: { type: String, required: true, trim: true },
    piso: { type: String, required: true, trim: true },
    apto: { type: String, required: true, trim: true },
    estatus: { type: String, enum: ['ACTIVO', 'INACTIVO'], default: 'ACTIVO' },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'inmuebles_x_propietario',
  }
);

export default mongoose.models.InmueblePropietario ||
  mongoose.model('InmueblePropietario', InmueblePropietarioSchema);
