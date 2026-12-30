import mongoose from 'mongoose';

/**
 * Conceptos asociados a una configuración de recibo de cobro.
 */
const ConceptosReciboSchema = new mongoose.Schema(
  {
    id_concepto: {
      type: mongoose.Schema.Types.ObjectId,
      default: function () {
        return this._id || new mongoose.Types.ObjectId();
      },
      unique: true,
      index: true,
    },
    id_recibo_conf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConfRecibosCobros',
      required: true,
      index: true,
    },
    id_categoria: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CategoriaConcepto',
      default: null,
      index: true,
    },
    cod_concepto: { type: String, required: true, uppercase: true, trim: true },
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true, default: '' },
    monto_dolar: { type: Number, required: true, min: 0, default: 0 },
    tipo_concepto: {
      type: String,
      enum: ['POR_DEFECTO', 'EXTRAORDINARIO', 'CUOTA_ESPECIAL', 'FONDOS'],
      required: true,
      default: 'POR_DEFECTO',
    },
    pos_recibo: { type: Number, required: true, min: 1, default: 1 },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'conceptos_recibo',
  }
);

ConceptosReciboSchema.index({ id_recibo_conf: 1, cod_concepto: 1 }, { unique: true });
ConceptosReciboSchema.index({ id_recibo_conf: 1, pos_recibo: 1 });

export default mongoose.models.ConceptosRecibo ||
  mongoose.model('ConceptosRecibo', ConceptosReciboSchema);
