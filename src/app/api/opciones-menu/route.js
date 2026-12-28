import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import OpcionMenu from '@/models/OpcionMenu';
import Rol from '@/models/Rol';
import Usuario from '@/models/Usuario';
import { getSessionUser } from '@/lib/auth';
import { ensureBaseData } from '@/lib/seedData';

function buildMenuTree(opciones) {
  const map = new Map();
  const roots = [];

  for (const op of opciones) {
    map.set(op._id.toString(), {
      ...op,
      _id: op._id.toString(),
      id_padre: op.id_padre ? op.id_padre.toString() : null,
      roles: (op.roles || []).map((r) => r.toString()),
      hijos: [],
    });
  }

  for (const item of map.values()) {
    if (item.id_padre && map.has(item.id_padre)) {
      map.get(item.id_padre).hijos.push(item);
    } else if (!item.id_padre) {
      roots.push(item);
    }
  }

  roots.sort((a, b) => a.orden - b.orden);
  for (const root of roots) {
    root.hijos.sort((a, b) => a.orden - b.orden);
  }

  return roots;
}

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }

    await connectDB();
    await ensureBaseData();

    const { searchParams } = new URL(request.url);
    const todas = searchParams.get('todas') === 'true';

    if (todas && session.rol === 'ADMINISTRADOR') {
      const opciones = await OpcionMenu.find().sort({ orden: 1, createdAt: 1 }).lean();
      return NextResponse.json({ ok: true, opciones: buildMenuTree(opciones) });
    }

    let rolId = null;
    if (session.rol) {
      const rolDoc = await Rol.findOne({ nombre: session.rol, estatus: 'ACTIVO' })
        .select('_id')
        .lean();
      rolId = rolDoc?._id || null;
    }

    if (!rolId && session.id) {
      const usuarioDoc = await Usuario.findById(session.id).select('id_rol').lean();
      rolId = usuarioDoc?.id_rol || null;
    }

    if (!rolId) {
      return NextResponse.json({ ok: true, opciones: [] });
    }

    const opciones = await OpcionMenu.find({
      estatus: 'ACTIVO',
      roles: rolId,
    })
      .sort({ orden: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({ ok: true, opciones: buildMenuTree(opciones) });
  } catch (error) {
    console.error('Error en GET /api/opciones-menu:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al obtener las opciones del menú.' },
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
        { ok: false, message: 'Solo los administradores pueden crear opciones de menú.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await request.json();

    if (!body?.codigo?.trim() || !body?.nombre?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'El código y nombre de la opción son obligatorios.' },
        { status: 400 }
      );
    }

    const codigoNorm = body.codigo.trim().toLowerCase();
    const existe = await OpcionMenu.findOne({ codigo: codigoNorm });
    if (existe) {
      return NextResponse.json(
        { ok: false, message: `Ya existe una opción con el código "${codigoNorm}".` },
        { status: 409 }
      );
    }

    const nuevaOpcion = await OpcionMenu.create({
      codigo: codigoNorm,
      nombre: body.nombre.trim(),
      ruta: body.ruta?.trim() || '',
      icono: body.icono?.trim() || 'default',
      id_padre: body.id_padre || null,
      orden: Number(body.orden) || 0,
      coincidencia_ruta: body.coincidencia_ruta === 'PREFIX' ? 'PREFIX' : 'EXACT',
      roles: Array.isArray(body.roles) ? body.roles : [],
      estatus: body.estatus === 'INACTIVO' ? 'INACTIVO' : 'ACTIVO',
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json({ ok: true, opcion: nuevaOpcion }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/opciones-menu:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear la opción de menú.' },
      { status: 500 }
    );
  }
}
