import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservacion from '@/models/Reservacion';
import Espacio from '@/models/Espacio';
import ElementoEspacio from '@/models/ElementoEspacio';
import Usuario from '@/models/Usuario';
import { getSessionUser } from '@/lib/auth';

function timeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const mis = searchParams.get('mis') === 'true';
    const incluirPasadas = searchParams.get('incluirPasadas') === 'true';
    const soloPasadas = searchParams.get('soloPasadas') === 'true';
    const mes = searchParams.get('mes');
    const fecha = searchParams.get('fecha');
    const estatus = searchParams.get('estatus');

    const query = {};
    if (session.id_condominio) query.id_condominio = session.id_condominio;
    if (mis) query.id_usuario = session.id;
    if (fecha) {
      query.fecha_reserva = fecha;
    } else if (mes) {
      query.fecha_reserva = { $regex: `^${mes}` };
    } else if (mis) {
      const hoy = new Date();
      const sysdate = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
      if (soloPasadas) {
        query.fecha_reserva = { $lt: sysdate };
      } else if (!incluirPasadas) {
        query.fecha_reserva = { $gte: sysdate };
      }
    }
    if (estatus && estatus !== 'TODAS') query.estatus = estatus;

    const reservaciones = await Reservacion.find(query)
      .populate({
        path: 'id_espacio',
        model: Espacio,
        select: 'nombre subtitulo icono imagen_url modalidad_reserva',
      })
      .populate({
        path: 'id_elemento',
        model: ElementoEspacio,
        select: 'nombre descripcion estatus createdAt',
      })
      .populate({ path: 'id_usuario', model: Usuario, select: 'nombres apellidos email' })
      .sort({ fecha_reserva: -1, createdAt: -1 })
      .lean();

    const formatted = reservaciones.map((r) => ({
      ...r,
      _id: r._id.toString(),
      id_condominio: r.id_condominio?.toString(),
      id_espacio: r.id_espacio ? { ...r.id_espacio, _id: r.id_espacio._id.toString() } : null,
      id_elemento: r.id_elemento ? { ...r.id_elemento, _id: r.id_elemento._id.toString() } : null,
      id_usuario: r.id_usuario ? { ...r.id_usuario, _id: r.id_usuario._id.toString() } : null,
    }));

    return NextResponse.json({ ok: true, reservaciones: formatted });
  } catch (error) {
    console.error('Error en GET /api/reservaciones:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al consultar reservaciones.' },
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

    await connectDB();
    const {
      id_espacio,
      id_elemento,
      fecha_reserva,
      hora_inicio,
      hora_fin,
      cantidad_invitados,
      observaciones,
    } = (await request.json()) || {};

    if (!id_espacio || !fecha_reserva) {
      return NextResponse.json(
        { ok: false, message: 'Debe seleccionar un espacio y una fecha de reserva.' },
        { status: 400 }
      );
    }

    const espacio = await Espacio.findById(id_espacio);
    if (!espacio || espacio.estatus !== 'ACTIVO') {
      return NextResponse.json(
        { ok: false, message: 'El espacio seleccionado no está disponible para reservar.' },
        { status: 404 }
      );
    }

    const elementosDelEspacio = await ElementoEspacio.find({
      id_espacio: espacio._id,
      estatus: { $ne: 'INACTIVO' },
    }).lean();

    let elementoSeleccionado = null;
    if (elementosDelEspacio.length > 0) {
      if (!id_elemento) {
        return NextResponse.json(
          { ok: false, message: `Debe seleccionar un elemento de ${espacio.nombre}.` },
          { status: 400 }
        );
      }
      elementoSeleccionado = await ElementoEspacio.findOne({
        _id: id_elemento,
        id_espacio: espacio._id,
      });
      if (!elementoSeleccionado || elementoSeleccionado.estatus !== 'ACTIVO') {
        return NextResponse.json(
          { ok: false, message: 'El elemento seleccionado no está disponible para reservar.' },
          { status: 404 }
        );
      }
    }

    const capacidadMax = elementoSeleccionado?.capacidad_maxima || espacio.capacidad_maxima;
    const invitadosNum = Number(cantidad_invitados) || 1;
    if (invitadosNum > capacidadMax) {
      return NextResponse.json(
        { ok: false, message: `Excede la capacidad máxima (${capacidadMax} personas).` },
        { status: 400 }
      );
    }

    const reservasQuery = {
      id_espacio: espacio._id,
      fecha_reserva,
      estatus: { $in: ['CONFIRMADA', 'PENDIENTE'] },
    };
    if (elementoSeleccionado) {
      reservasQuery.id_elemento = elementoSeleccionado._id;
    }

    const reservasExistentes = await Reservacion.find(reservasQuery);

    if (espacio.modalidad_reserva === 'DIA_COMPLETO') {
      if (reservasExistentes.length > 0) {
        const nombreObjetivo = elementoSeleccionado
          ? `${espacio.nombre} (${elementoSeleccionado.nombre})`
          : espacio.nombre;
        return NextResponse.json(
          { ok: false, message: `${nombreObjetivo} ya está reservado para el día ${fecha_reserva}.` },
          { status: 409 }
        );
      }
    } else {
      if (!hora_inicio || !hora_fin) {
        return NextResponse.json(
          { ok: false, message: 'Debe indicar hora de inicio y hora de fin.' },
          { status: 400 }
        );
      }
      const startMin = timeToMinutes(hora_inicio);
      const endMin = timeToMinutes(hora_fin);
      const openMin = timeToMinutes(espacio.hora_apertura);
      const closeMin = timeToMinutes(espacio.hora_cierre);

      if (startMin === null || endMin === null || startMin >= endMin) {
        return NextResponse.json(
          { ok: false, message: 'La hora fin debe ser posterior a la hora inicio.' },
          { status: 400 }
        );
      }
      if (startMin < openMin || endMin > closeMin) {
        return NextResponse.json(
          { ok: false, message: `Horario permitido: ${espacio.hora_apertura} a ${espacio.hora_cierre}.` },
          { status: 400 }
        );
      }
      const haySolapamiento = reservasExistentes.some((r) => {
        const rStart = timeToMinutes(r.hora_inicio);
        const rEnd = timeToMinutes(r.hora_fin);
        return rStart !== null && rEnd !== null && startMin < rEnd && endMin > rStart;
      });
      if (haySolapamiento) {
        return NextResponse.json(
          { ok: false, message: `El horario ${hora_inicio} - ${hora_fin} se solapa con otra reserva.` },
          { status: 409 }
        );
      }
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const codigo_reserva = `RES-${fecha_reserva.replaceAll('-', '').slice(0, 6)}-${randomCode}`;

    const nuevaReserva = await Reservacion.create({
      codigo_reserva,
      id_condominio: espacio.id_condominio,
      id_espacio: espacio._id,
      id_elemento: elementoSeleccionado ? elementoSeleccionado._id : null,
      id_usuario: session.id,
      fecha_reserva,
      modalidad: espacio.modalidad_reserva,
      hora_inicio: espacio.modalidad_reserva === 'POR_HORAS' ? hora_inicio : null,
      hora_fin: espacio.modalidad_reserva === 'POR_HORAS' ? hora_fin : null,
      cantidad_invitados: invitadosNum,
      observaciones: observaciones?.trim() || '',
      estatus: 'CONFIRMADA',
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json({ ok: true, reservacion: nuevaReserva }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/reservaciones:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al registrar la reservación.' },
      { status: 500 }
    );
  }
}
