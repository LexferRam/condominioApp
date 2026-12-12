import mongoose from 'mongoose';

const ReciboPropietarioSchema = new mongoose.Schema(
  {
    nro_recibo: { type: String, required: true, trim: true },
    id_recibo_conf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConfReciboCobro',
      required: true,
    },
    id_propietario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Propietario',
      required: true,
    },
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    id_detalle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConceptoRecibo',
      required: true,
    },
    cod_concepto: { type: String, required: true, trim: true },
    monto_pagar_ext: { type: Number, required: true, default: 0 },
    monto_local: { type: Number, required: true, default: 0 },
    estatus: {
      type: String,
      enum: ['PENDIENTE', 'PAGADO', 'ANULADO'],
      default: 'PENDIENTE',
    },
  },
  {
    timestamps: true,
    collection: 'recibo_x_propietario',
  }
);

export default mongoose.models.ReciboPropietario ||
  mongoose.model('ReciboPropietario', ReciboPropietarioSchema);
