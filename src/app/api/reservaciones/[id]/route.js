import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservacion from '@/models/Reservacion';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const reserva = await Reservacion.findById(id);
    if (!reserva) {
      return NextResponse.json(
        { ok: false, message: 'Reservación no encontrada.' },
        { status: 404 }
      );
    }

    const esPropietarioReserva = reserva.id_usuario.toString() === session.id;
    const esAdmin = session.rol === 'ADMINISTRADOR';

    if (!esPropietarioReserva && !esAdmin) {
      return NextResponse.json(
        { ok: false, message: 'No tiene permisos para modificar esta reservación.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { estatus } = body || {};

    if (!['CONFIRMADA', 'PENDIENTE', 'CANCELADA'].includes(estatus)) {
      return NextResponse.json({ ok: false, message: 'Estatus inválido.' }, { status: 400 });
    }

    reserva.estatus = estatus;
    reserva.actualizado_por = session.email;
    await reserva.save();

    return NextResponse.json({ ok: true, reservacion: reserva });
  } catch (error) {
    console.error('Error en PATCH /api/reservaciones/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al actualizar la reservación.' },
      { status: 500 }
    );
  }
}
