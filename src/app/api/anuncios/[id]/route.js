import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Anuncio from '@/models/Anuncio';
import { getSessionUser } from '@/lib/auth';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para editar anuncios.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const anuncio = await Anuncio.findById(id);
    if (!anuncio) {
      return NextResponse.json({ ok: false, message: 'Anuncio no encontrado.' }, { status: 404 });
    }

    const body = await request.json();

    if (body.nombre !== undefined) {
      if (!body.nombre?.trim()) {
        return NextResponse.json(
          { ok: false, message: 'El nombre del anuncio es obligatorio.' },
          { status: 400 }
        );
      }
      anuncio.nombre = body.nombre.trim();
    }

    if (body.id_tipo !== undefined) anuncio.id_tipo = body.id_tipo;
    if (body.estatus_evento !== undefined) anuncio.estatus_evento = body.estatus_evento;
    if (body.descripcion !== undefined) anuncio.descripcion = body.descripcion?.trim() || '';
    if (body.lugar_evento !== undefined) anuncio.lugar_evento = body.lugar_evento?.trim() || '';
    if (body.horario_evento !== undefined) {
      anuncio.horario_evento = body.horario_evento?.trim() || '';
    }
    if (body.fecha_evento !== undefined) {
      anuncio.fecha_evento = body.fecha_evento ? new Date(body.fecha_evento) : null;
    }

    const nextInicio =
      body.fecha_inicio_anuncio !== undefined
        ? new Date(body.fecha_inicio_anuncio)
        : anuncio.fecha_inicio_anuncio;
    const nextFin =
      body.fecha_fin_anuncio !== undefined
        ? new Date(body.fecha_fin_anuncio)
        : anuncio.fecha_fin_anuncio;

    if (Number.isNaN(nextInicio?.getTime()) || Number.isNaN(nextFin?.getTime())) {
      return NextResponse.json(
        { ok: false, message: 'Las fechas de vigencia no son válidas.' },
        { status: 400 }
      );
    }
    if (nextFin < nextInicio) {
      return NextResponse.json(
        { ok: false, message: 'La fecha fin del anuncio debe ser mayor o igual a la fecha inicio.' },
        { status: 400 }
      );
    }

    anuncio.fecha_inicio_anuncio = nextInicio;
    anuncio.fecha_fin_anuncio = nextFin;
    anuncio.actualizado_por = session.email;

    await anuncio.save();
    return NextResponse.json({ ok: true, anuncio });
  } catch (error) {
    console.error('Error en PATCH /api/anuncios/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al actualizar el anuncio.' },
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
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para eliminar anuncios.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const eliminado = await Anuncio.findByIdAndDelete(id);
    if (!eliminado) {
      return NextResponse.json({ ok: false, message: 'Anuncio no encontrado.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, message: 'Anuncio eliminado correctamente.' });
  } catch (error) {
    console.error('Error en DELETE /api/anuncios/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al eliminar el anuncio.' },
      { status: 500 }
    );
  }
}
