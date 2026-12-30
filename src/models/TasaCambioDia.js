import mongoose from 'mongoose';

function normalizeUtcDay(value) {
  if (!value) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/**
 * Tasa de cambio diaria (Bs / USD).
 */
const TasaCambioDiaSchema = new mongoose.Schema(
  {
    fecha: {
      type: Date,
      required: true,
      unique: true,
      index: true,
      set: normalizeUtcDay,
    },
    valor_tasa: { type: Number, required: true, min: 0.0001 },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'tasas_cambio_dia',
  }
);

export default mongoose.models.TasaCambioDia ||
  mongoose.model('TasaCambioDia', TasaCambioDiaSchema);
