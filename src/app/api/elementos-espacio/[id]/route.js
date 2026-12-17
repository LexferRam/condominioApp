import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ElementoEspacio from '@/models/ElementoEspacio';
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
        { ok: false, message: 'Solo los administradores pueden editar elementos.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const elemento = await ElementoEspacio.findById(id);
    if (!elemento) {
      return NextResponse.json({ ok: false, message: 'Elemento no encontrado.' }, { status: 404 });
    }

    const body = await request.json();

    if (body.nombre !== undefined) {
      if (!String(body.nombre).trim()) {
        return NextResponse.json(
          { ok: false, message: 'El nombre del elemento es obligatorio.' },
          { status: 400 }
        );
      }
      elemento.nombre = String(body.nombre).trim();
    }

    if (body.descripcion !== undefined) {
      elemento.descripcion = String(body.descripcion).trim();
    }

    if (body.estatus !== undefined) {
      if (!['ACTIVO', 'MANTENIMIENTO', 'INACTIVO'].includes(body.estatus)) {
        return NextResponse.json({ ok: false, message: 'Estatus inválido.' }, { status: 400 });
      }
      elemento.estatus = body.estatus;
    }

    if (body.capacidad_maxima !== undefined) {
      elemento.capacidad_maxima =
        body.capacidad_maxima === null || body.capacidad_maxima === ''
          ? null
          : Math.max(1, Number(body.capacidad_maxima) || 1);
    }

    if (body.orden !== undefined) {
      elemento.orden = Number(body.orden) || 0;
    }

    elemento.actualizado_por = session.email;
    await elemento.save();

    return NextResponse.json({
      ok: true,
      elemento: {
        ...elemento.toObject(),
        _id: elemento._id.toString(),
        id_condominio: elemento.id_condominio.toString(),
        id_espacio: elemento.id_espacio.toString(),
      },
    });
  } catch (error) {
    console.error('Error en PATCH /api/elementos-espacio/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al actualizar el elemento.' },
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
        { ok: false, message: 'Solo los administradores pueden eliminar elementos.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const elemento = await ElementoEspacio.findById(id);
    if (!elemento) {
      return NextResponse.json({ ok: false, message: 'Elemento no encontrado.' }, { status: 404 });
    }

    const reservasCount = await Reservacion.countDocuments({ id_elemento: id });
    if (reservasCount > 0) {
      elemento.estatus = 'INACTIVO';
      elemento.actualizado_por = session.email;
      await elemento.save();
      return NextResponse.json({
        ok: true,
        softDeleted: true,
        message: 'El elemento tiene reservaciones históricas; se marcó como INACTIVO.',
      });
    }

    await ElementoEspacio.findByIdAndDelete(id);
    return NextResponse.json({
      ok: true,
      softDeleted: false,
      message: 'Elemento eliminado correctamente.',
    });
  } catch (error) {
    console.error('Error en DELETE /api/elementos-espacio/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al eliminar el elemento.' },
      { status: 500 }
    );
  }
}
