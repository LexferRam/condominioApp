import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Espacio from '@/models/Espacio';
import ElementoEspacio from '@/models/ElementoEspacio';
import { getSessionUser } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const espacio = await Espacio.findById(id).lean();
    if (!espacio) {
      return NextResponse.json({ ok: false, message: 'Área común no encontrada.' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const incluirInactivos = searchParams.get('incluirInactivos') === 'true';

    const filter = { id_espacio: id };
    if (!(incluirInactivos && session.rol === 'ADMINISTRADOR')) {
      filter.estatus = { $ne: 'INACTIVO' };
    }

    const elementos = await ElementoEspacio.find(filter)
      .sort({ orden: 1, createdAt: 1 })
      .lean();

    const formatted = elementos.map((el) => ({
      ...el,
      _id: el._id.toString(),
      id_condominio: el.id_condominio.toString(),
      id_espacio: el.id_espacio.toString(),
    }));

    return NextResponse.json({ ok: true, elementos: formatted });
  } catch (error) {
    console.error('Error en GET /api/espacios/[id]/elementos:', error);
    return NextResponse.json(
      { ok: false, message: 'Error obteniendo elementos del espacio.' },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { ok: false, message: 'Solo los administradores pueden crear elementos.' },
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
    if (!body?.nombre?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'El nombre del elemento es obligatorio.' },
        { status: 400 }
      );
    }

    const capacidadRaw = body.capacidad_maxima;
    const capacidad_maxima =
      capacidadRaw !== undefined && capacidadRaw !== null && capacidadRaw !== ''
        ? Math.max(1, Number(capacidadRaw) || 1)
        : null;

    const nuevoElemento = await ElementoEspacio.create({
      id_condominio: espacio.id_condominio,
      id_espacio: espacio._id,
      nombre: body.nombre.trim(),
      descripcion: body.descripcion?.trim() || '',
      capacidad_maxima,
      estatus: body.estatus || 'ACTIVO',
      orden: Number(body.orden) || 0,
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json(
      {
        ok: true,
        elemento: {
          ...nuevoElemento.toObject(),
          _id: nuevoElemento._id.toString(),
          id_condominio: nuevoElemento.id_condominio.toString(),
          id_espacio: nuevoElemento.id_espacio.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error en POST /api/espacios/[id]/elementos:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear el elemento.' },
      { status: 500 }
    );
  }
}
