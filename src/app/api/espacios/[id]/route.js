import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Espacio from '@/models/Espacio';
import Reservacion from '@/models/Reservacion';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { ok: false, message: 'Solo los administradores pueden editar áreas comunes.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const espacio = await Espacio.findById(id);
    if (!espacio) {
      return NextResponse.json({ ok: false, message: 'Área común no encontrada.' }, { status: 404 });
    }

    const body = await request.json();
    const campos = [
      'nombre',
      'subtitulo',
      'descripcion',
      'imagen_url',
      'icono',
      'modalidad_reserva',
      'hora_apertura',
      'hora_cierre',
      'estatus',
    ];

    for (const campo of campos) {
      if (body[campo] !== undefined) {
        espacio[campo] = typeof body[campo] === 'string' ? body[campo].trim() : body[campo];
      }
    }

    if (body.capacidad_maxima !== undefined) {
      espacio.capacidad_maxima = Math.max(1, Number(body.capacidad_maxima) || 1);
    }

    espacio.actualizado_por = session.email;
    await espacio.save();

    return NextResponse.json({ ok: true, espacio });
  } catch (error) {
    console.error('Error en PATCH /api/espacios/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al actualizar el área común.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { ok: false, message: 'Solo los administradores pueden eliminar áreas comunes.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const espacio = await Espacio.findById(id);
    if (!espacio) {
      return NextResponse.json({ ok: false, message: 'Área común no encontrada.' }, { status: 404 });
    }

    const reservasCount = await Reservacion.countDocuments({ id_espacio: id });
    if (reservasCount > 0) {
      espacio.estatus = 'INACTIVO';
      espacio.actualizado_por = session.email;
      await espacio.save();
      return NextResponse.json({
        ok: true,
        softDeleted: true,
        message: 'El área tiene reservaciones históricas; se marcó como INACTIVA.',
      });
    }

    await Espacio.findByIdAndDelete(id);
    return NextResponse.json({
      ok: true,
      softDeleted: false,
      message: 'Área común eliminada correctamente.',
    });
  } catch (error) {
    console.error('Error en DELETE /api/espacios/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al eliminar el área común.' },
      { status: 500 }
    );
  }
}
