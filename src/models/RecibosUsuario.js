import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

/**
 * Recibos emitidos por propietario/concepto con numeración autoincremental.
 */
const RecibosUsuarioSchema = new mongoose.Schema(
  {
    id_recibo_usuario: {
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
    id_propietario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Propietario',
      required: true,
      index: true,
    },
    id_inmueble: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InmueblePropietario',
      default: null,
      index: true,
    },
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
      index: true,
    },
    id_concepto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConceptosRecibo',
      required: true,
    },
    nro_recibo: { type: Number, required: true, index: true },
    monto_pagar_dolar: { type: Number, required: true, min: 0, default: 0 },
    monto_pagar_bs: { type: Number, required: true, min: 0, default: 0 },
    tasa_emision: { type: Number, default: null },
    tasa_pago: { type: Number, default: null },
    estatus: {
      type: String,
      enum: ['PENDIENTE', 'PAGO_AVISADO', 'PAGADO', 'ANULADO'],
      default: 'PENDIENTE',
      index: true,
    },
    fecha_emision: { type: Date, required: true, default: Date.now },
    fecha_pago: { type: Date, default: null },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'recibos_usuario',
  }
);

RecibosUsuarioSchema.index({ nro_recibo: 1, id_concepto: 1 }, { unique: true });
RecibosUsuarioSchema.index({ id_propietario: 1, estatus: 1, fecha_emision: -1 });

RecibosUsuarioSchema.pre('validate', async function (next) {
  if (this.isNew && (this.nro_recibo === undefined || this.nro_recibo === null)) {
    try {
      this.nro_recibo = await getNextSequence('nro_recibo');
    } catch (err) {
      return next(err);
    }
  }
  return next();
});

export default mongoose.models.RecibosUsuario ||
  mongoose.model('RecibosUsuario', RecibosUsuarioSchema);
