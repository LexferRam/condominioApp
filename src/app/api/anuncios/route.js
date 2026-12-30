import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Anuncio from '@/models/Anuncio';
import TipoAnuncio from '@/models/TipoAnuncio';
import EstatusEvento from '@/models/EstatusEvento';
import Usuario from '@/models/Usuario';
import { getSessionUser } from '@/lib/auth';
import { ensureBaseData } from '@/lib/seedData';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }

    await connectDB();
    await ensureBaseData();

    const { searchParams } = new URL(request.url);
    const soloVigentes = searchParams.get('vigentes') === 'true';

    const query = {};
    if (soloVigentes) {
      const inicioHoy = new Date();
      inicioHoy.setUTCHours(0, 0, 0, 0);
      const finHoy = new Date();
      finHoy.setUTCHours(23, 59, 59, 999);
      query.fecha_inicio_anuncio = { $lte: finHoy };
      query.fecha_fin_anuncio = { $gte: inicioHoy };
    }

    const [anuncios, tiposAnuncio, estatusEventos] = await Promise.all([
      Anuncio.find(query)
        .populate({ path: 'id_tipo', model: TipoAnuncio, select: 'nombre estatus' })
        .populate({ path: 'estatus_evento', model: EstatusEvento, select: 'nombre estatus' })
        .populate({ path: 'id_usuario', model: Usuario, select: 'nombres apellidos email' })
        .sort({ fecha_evento: 1, fecha_inicio_anuncio: -1, createdAt: -1 })
        .lean(),
      TipoAnuncio.find({ estatus: 'ACTIVO' }).sort({ nombre: 1 }).lean(),
      EstatusEvento.find({ estatus: 'ACTIVO' }).sort({ nombre: 1 }).lean(),
    ]);

    const formatted = anuncios.map((a) => ({
      ...a,
      _id: a._id.toString(),
      id_anuncio: a.id_anuncio?.toString() || a._id.toString(),
      id_tipo: a.id_tipo ? { ...a.id_tipo, _id: a.id_tipo._id.toString() } : null,
      estatus_evento: a.estatus_evento
        ? { ...a.estatus_evento, _id: a.estatus_evento._id.toString() }
        : null,
      id_usuario: a.id_usuario ? { ...a.id_usuario, _id: a.id_usuario._id.toString() } : null,
    }));

    return NextResponse.json({
      ok: true,
      anuncios: formatted,
      tiposAnuncio: tiposAnuncio.map((t) => ({ ...t, _id: t._id.toString() })),
      estatusEventos: estatusEventos.map((e) => ({ ...e, _id: e._id.toString() })),
    });
  } catch (error) {
    console.error('Error en GET /api/anuncios:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al obtener los anuncios.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para crear anuncios.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await request.json();

    if (
      !body?.nombre?.trim()
      || !body?.id_tipo
      || !body?.estatus_evento
      || !body?.fecha_inicio_anuncio
      || !body?.fecha_fin_anuncio
    ) {
      return NextResponse.json(
        {
          ok: false,
          message:
            'Nombre, tipo de anuncio, estatus y fechas de vigencia del anuncio son obligatorios.',
        },
        { status: 400 }
      );
    }

    const fechaInicio = new Date(body.fecha_inicio_anuncio);
    const fechaFin = new Date(body.fecha_fin_anuncio);
    if (Number.isNaN(fechaInicio.getTime()) || Number.isNaN(fechaFin.getTime())) {
      return NextResponse.json(
        { ok: false, message: 'Las fechas de vigencia del anuncio no son válidas.' },
        { status: 400 }
      );
    }
    if (fechaFin < fechaInicio) {
      return NextResponse.json(
        { ok: false, message: 'La fecha fin del anuncio debe ser mayor o igual a la fecha inicio.' },
        { status: 400 }
      );
    }

    const fechaEvento = body.fecha_evento ? new Date(body.fecha_evento) : null;
    if (body.fecha_evento && Number.isNaN(fechaEvento?.getTime())) {
      return NextResponse.json(
        { ok: false, message: 'La fecha del evento no es válida.' },
        { status: 400 }
      );
    }

    const nuevoAnuncio = await Anuncio.create({
      id_tipo: body.id_tipo,
      nombre: body.nombre.trim(),
      descripcion: body.descripcion?.trim() || '',
      lugar_evento: body.lugar_evento?.trim() || '',
      fecha_evento: fechaEvento,
      horario_evento: body.horario_evento?.trim() || '',
      estatus_evento: body.estatus_evento,
      fecha_inicio_anuncio: fechaInicio,
      fecha_fin_anuncio: fechaFin,
      id_usuario: session.id,
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json({ ok: true, anuncio: nuevoAnuncio }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/anuncios:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear el anuncio.' },
      { status: 500 }
    );
  }
}
