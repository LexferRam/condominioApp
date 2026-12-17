import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Espacio from '@/models/Espacio';
import ElementoEspacio from '@/models/ElementoEspacio';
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
    const mostrarInactivos = incluirInactivos && session.rol === 'ADMINISTRADOR';

    const filter = mostrarInactivos ? {} : { estatus: { $ne: 'INACTIVO' } };
    if (session.id_condominio) {
      filter.id_condominio = session.id_condominio;
    }

    const espacios = await Espacio.find(filter).sort({ createdAt: 1 }).lean();
    const espacioIds = espacios.map((e) => e._id);

    const elementosFilter = { id_espacio: { $in: espacioIds } };
    if (!mostrarInactivos) {
      elementosFilter.estatus = { $ne: 'INACTIVO' };
    }
    const todosElementos = await ElementoEspacio.find(elementosFilter)
      .sort({ orden: 1, createdAt: 1 })
      .lean();

    let reservasDelDia = [];
    if (fecha) {
      reservasDelDia = await Reservacion.find({
        fecha_reserva: fecha,
        estatus: { $in: ['CONFIRMADA', 'PENDIENTE'] },
      })
        .select('id_espacio id_elemento modalidad hora_inicio hora_fin estatus codigo_reserva')
        .lean();
    }

    const espaciosConDisponibilidad = espacios.map((espacio) => {
      const espIdStr = espacio._id.toString();
      const reservasEspacio = reservasDelDia.filter(
        (r) => r.id_espacio.toString() === espIdStr
      );

      const elementosEspacio = todosElementos
        .filter((el) => el.id_espacio.toString() === espIdStr)
        .map((el) => {
          const elIdStr = el._id.toString();
          const reservasEl = reservasEspacio.filter(
            (r) => r.id_elemento && r.id_elemento.toString() === elIdStr
          );

          let elEstado = 'DISPONIBLE';
          if (espacio.estatus === 'MANTENIMIENTO' || el.estatus === 'MANTENIMIENTO') {
            elEstado = 'MANTENIMIENTO';
          } else if (el.estatus === 'INACTIVO') {
            elEstado = 'INACTIVO';
          } else if (fecha && reservasEl.length > 0) {
            elEstado =
              espacio.modalidad_reserva === 'DIA_COMPLETO' ? 'RESERVADO' : 'PARCIAL';
          }

          return {
            ...el,
            _id: elIdStr,
            id_condominio: el.id_condominio.toString(),
            id_espacio: el.id_espacio.toString(),
            estado_disponibilidad: elEstado,
            reservas_dia: reservasEl.map((r) => ({
              ...r,
              _id: r._id.toString(),
              id_espacio: r.id_espacio.toString(),
              id_elemento: r.id_elemento ? r.id_elemento.toString() : null,
            })),
          };
        });

      const elementosNoInactivos = elementosEspacio.filter((el) => el.estatus !== 'INACTIVO');
      const elementosActivos = elementosEspacio.filter((el) => el.estatus === 'ACTIVO');

      let estado_disponibilidad = 'DISPONIBLE';
      if (espacio.estatus === 'MANTENIMIENTO') {
        estado_disponibilidad = 'MANTENIMIENTO';
      } else if (elementosNoInactivos.length > 0) {
        if (elementosActivos.length === 0) {
          estado_disponibilidad = 'MANTENIMIENTO';
        } else if (fecha) {
          const todosReservados = elementosActivos.every(
            (el) => el.estado_disponibilidad === 'RESERVADO'
          );
          const algunoConReserva = elementosActivos.some(
            (el) =>
              el.estado_disponibilidad === 'RESERVADO' ||
              el.estado_disponibilidad === 'PARCIAL'
          );
          if (todosReservados) {
            estado_disponibilidad = 'RESERVADO';
          } else if (algunoConReserva) {
            estado_disponibilidad = 'PARCIAL';
          }
        }
      } else if (fecha && reservasEspacio.length > 0) {
        if (espacio.modalidad_reserva === 'DIA_COMPLETO') {
          estado_disponibilidad = 'RESERVADO';
        } else {
          estado_disponibilidad = 'PARCIAL';
        }
      }

      return {
        ...espacio,
        _id: espIdStr,
        id_condominio: espacio.id_condominio.toString(),
        estado_disponibilidad,
        elementos: elementosEspacio,
        reservas_dia: reservasEspacio.map((r) => ({
          ...r,
          _id: r._id.toString(),
          id_espacio: r.id_espacio.toString(),
          id_elemento: r.id_elemento ? r.id_elemento.toString() : null,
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
