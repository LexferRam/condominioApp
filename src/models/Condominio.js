import mongoose from 'mongoose';

const CondominioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    rif: { type: String, required: true, unique: true, trim: true },
    direccion: { type: String, required: true, trim: true },
    moneda_base: { type: String, default: 'USD', trim: true },
    moneda_secundaria: { type: String, default: 'VES', trim: true },
    dia_corte: { type: Number, default: 1, min: 1, max: 31 },
    estatus: { type: String, enum: ['ACTIVO', 'INACTIVO'], default: 'ACTIVO' },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'condominios',
  }
);

export default mongoose.models.Condominio || mongoose.model('Condominio', CondominioSchema);
