import mongoose from 'mongoose';

/**
 * Categoría de conceptos de recibo vinculada con ConceptosRecibo.
 */
const CategoriaConceptoSchema = new mongoose.Schema(
  {
    id_categoria: {
      type: mongoose.Schema.Types.ObjectId,
      default: function () {
        return this._id || new mongoose.Types.ObjectId();
      },
      unique: true,
      index: true,
    },
    codigoCategoria: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true, default: '' },
    estatus: {
      type: String,
      enum: ['ACTIVO', 'INACTIVO'],
      default: 'ACTIVO',
      index: true,
    },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'categorias_conceptos',
  }
);

export default mongoose.models.CategoriaConcepto ||
  mongoose.model('CategoriaConcepto', CategoriaConceptoSchema);
