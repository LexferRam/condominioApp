import mongoose from 'mongoose';

const ConfReciboCobroSchema = new mongoose.Schema(
  {
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    moneda_base: { type: String, default: 'USD', trim: true },
    moneda_recibo: { type: String, default: 'USD', trim: true },
    fecha_valida: { type: Date, required: true, default: Date.now },
    estatus: { type: String, enum: ['ACTIVO', 'INACTIVO'], default: 'ACTIVO' },
  },
  {
    timestamps: true,
    collection: 'conf_recibos_cobros',
  }
);

export default mongoose.models.ConfReciboCobro ||
  mongoose.model('ConfReciboCobro', ConfReciboCobroSchema);
