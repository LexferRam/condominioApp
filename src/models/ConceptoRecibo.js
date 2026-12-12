import mongoose from 'mongoose';

const ConceptoReciboSchema = new mongoose.Schema(
  {
    id_recibo_conf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConfReciboCobro',
      required: true,
    },
    cod_concepto: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true, trim: true },
    monto_dolar: { type: Number, required: true, default: 0 },
    tipo_concepto: { type: String, required: true, trim: true },
    pos_recibo: { type: Number, default: 1 },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'conceptos_x_recibo',
  }
);

export default mongoose.models.ConceptoRecibo ||
  mongoose.model('ConceptoRecibo', ConceptoReciboSchema);
