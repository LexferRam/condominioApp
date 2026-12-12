import mongoose from 'mongoose';

const EspacioSchema = new mongoose.Schema(
  {
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    nombre: { type: String, required: true, trim: true },
    subtitulo: { type: String, trim: true, default: '' },
    descripcion: { type: String, trim: true, default: '' },
    imagen_url: { type: String, trim: true, default: '' },
    icono: {
      type: String,
      enum: ['pool', 'salon', 'grill', 'sport', 'default'],
      default: 'default',
    },
    modalidad_reserva: {
      type: String,
      enum: ['DIA_COMPLETO', 'POR_HORAS'],
      required: true,
      default: 'POR_HORAS',
    },
    hora_apertura: { type: String, default: '08:00' },
    hora_cierre: { type: String, default: '22:00' },
    capacidad_maxima: { type: Number, default: 20, min: 1 },
    estatus: {
      type: String,
      enum: ['ACTIVO', 'MANTENIMIENTO', 'INACTIVO'],
      default: 'ACTIVO',
    },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'espacios',
  }
);

export default mongoose.models.Espacio || mongoose.model('Espacio', EspacioSchema);
