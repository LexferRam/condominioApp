import mongoose from 'mongoose';

const ReservacionSchema = new mongoose.Schema(
  {
    codigo_reserva: { type: String, required: true, unique: true, trim: true },
    id_condominio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Condominio',
      required: true,
    },
    id_espacio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Espacio',
      required: true,
    },
    id_elemento: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ElementoEspacio',
      default: null,
    },
    id_usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
    id_inmueble: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InmueblePropietario',
      default: null,
    },
    fecha_reserva: {
      type: String, // Formato YYYY-MM-DD para evitar desfases de zona horaria
      required: true,
      index: true,
    },
    modalidad: {
      type: String,
      enum: ['DIA_COMPLETO', 'POR_HORAS'],
      required: true,
    },
    hora_inicio: { type: String, default: null },
    hora_fin: { type: String, default: null },
    cantidad_invitados: { type: Number, default: 1, min: 1 },
    observaciones: { type: String, trim: true, default: '' },
    estatus: {
      type: String,
      enum: ['CONFIRMADA', 'PENDIENTE', 'CANCELADA'],
      default: 'CONFIRMADA',
    },
    creado_por: { type: String, default: 'SYSTEM' },
    actualizado_por: { type: String, default: 'SYSTEM' },
  },
  {
    timestamps: true,
    collection: 'reservaciones',
  }
);

ReservacionSchema.index({ id_espacio: 1, fecha_reserva: 1, estatus: 1 });
ReservacionSchema.index({ id_elemento: 1, fecha_reserva: 1, estatus: 1 });

if (mongoose.models.Reservacion && !mongoose.models.Reservacion.schema.path('id_elemento')) {
  delete mongoose.models.Reservacion;
}

export default mongoose.models.Reservacion || mongoose.model('Reservacion', ReservacionSchema);
