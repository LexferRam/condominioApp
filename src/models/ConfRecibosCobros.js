import mongoose from 'mongoose';

/**
 * Configuración de recibos de cobro por condominio y período.
 */
const ConfRecibosCobrosSchema = new mongoose.Schema(
  {
    id_recibo_conf: {
      type: mongoose.Schema.Types.ObjectId,
      default: function () {
        return this._id || new mongoose.Types.ObjectId();
      },
      unique: true,
      index: true,
    },
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
      index: true,
    },
    moneda_base: { type: String, default: 'USD', uppercase: true, trim: true },
    moneda_recibo: { type: String, default: 'VES', uppercase: true, trim: true },
    fecha_valida_inicio: { type: Date, required: true },
    estatus: {
      type: String,
      enum: ['PENDIENTE', 'VIGENTE', 'CERRADO', 'ANULADO'],
      default: 'PENDIENTE',
      index: true,
    },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'conf_recibos_cobros',
  }
);

ConfRecibosCobrosSchema.index(
  { id_condominio: 1, estatus: 1 },
  { unique: true, partialFilterExpression: { estatus: 'VIGENTE' } }
);

export default mongoose.models.ConfRecibosCobros ||
  mongoose.model('ConfRecibosCobros', ConfRecibosCobrosSchema);
