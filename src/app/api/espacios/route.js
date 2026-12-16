import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Espacio from '@/models/Espacio';
import Reservacion from '@/models/Reservacion';
import { getSessionUser } from '@/lib/auth';
import { ensureBaseData } from '@/lib/seedData';

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }

    await connectDB();
    await ensureBaseData();

    const { searchParams } = new URL(request.url);
    const fecha = searchParams.get('fecha'); // YYYY-MM-DD
    const incluirInactivos = searchParams.get('incluirInactivos') === 'true';

    const filter =
      incluirInactivos && session.rol === 'ADMINISTRADOR'
        ? {}
        : { estatus: { $ne: 'INACTIVO' } };
    if (session.id_condominio) {
      filter.id_condominio = session.id_condominio;
    }

    const espacios = await Espacio.find(filter).sort({ createdAt: 1 }).lean();

    let reservasDelDia = [];
    if (fecha) {
      reservasDelDia = await Reservacion.find({
        fecha_reserva: fecha,
        estatus: { $in: ['CONFIRMADA', 'PENDIENTE'] },
      })
        .select('id_espacio modalidad hora_inicio hora_fin estatus codigo_reserva')
        .lean();
    }

    const espaciosConDisponibilidad = espacios.map((espacio) => {
      const reservasEspacio = reservasDelDia.filter(
        (r) => r.id_espacio.toString() === espacio._id.toString()
      );

      let estado_disponibilidad = 'DISPONIBLE';
      if (espacio.estatus === 'MANTENIMIENTO') {
        estado_disponibilidad = 'MANTENIMIENTO';
      } else if (fecha && reservasEspacio.length > 0) {
        if (espacio.modalidad_reserva === 'DIA_COMPLETO') {
          estado_disponibilidad = 'RESERVADO';
        } else {
          // POR_HORAS: sigue disponible en otros horarios, o reservado parcialmente
          estado_disponibilidad = 'PARCIAL';
        }
      }

      return {
        ...espacio,
        _id: espacio._id.toString(),
        id_condominio: espacio.id_condominio.toString(),
        estado_disponibilidad,
        reservas_dia: reservasEspacio.map((r) => ({
          ...r,
          _id: r._id.toString(),
          id_espacio: r.id_espacio.toString(),
        })),
      };
    });

    return NextResponse.json({ ok: true, espacios: espaciosConDisponibilidad });
  } catch (error) {
    console.error('Error en GET /api/espacios:', error);
    return NextResponse.json(
      { ok: false, message: 'Error obteniendo espacios comunes.' },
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
    if (session.rol !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { ok: false, message: 'Solo los administradores pueden crear espacios.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await request.json();

    if (!body?.nombre?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'El nombre del área común es obligatorio.' },
        { status: 400 }
      );
    }

    const nuevoEspacio = await Espacio.create({
      id_condominio: session.id_condominio,
      nombre: body.nombre.trim(),
      subtitulo: body.subtitulo?.trim() || 'Área común',
      descripcion: body.descripcion?.trim() || '',
      imagen_url: body.imagen_url || '/images/toldosPiscina.jpeg',
      icono: body.icono || 'default',
      modalidad_reserva: body.modalidad_reserva || 'POR_HORAS',
      hora_apertura: body.hora_apertura || '08:00',
      hora_cierre: body.hora_cierre || '22:00',
      capacidad_maxima: Number(body.capacidad_maxima) || 20,
      estatus: body.estatus || 'ACTIVO',
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json({ ok: true, espacio: nuevoEspacio }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/espacios:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear espacio.' },
      { status: 500 }
    );
  }
}
