import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Rol from '@/models/Rol';
import Usuario from '@/models/Usuario';
import { getSessionUser } from '@/lib/auth';
import { ensureBaseData } from '@/lib/seedData';

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== 'ADMINISTRADOR') {
      return NextResponse.json({ ok: false, message: 'Acceso denegado.' }, { status: 403 });
    }

    await connectDB();
    await ensureBaseData();

    const { searchParams } = new URL(request.url);
    const soloActivos = searchParams.get('soloActivos') === 'true';

    const filter = soloActivos ? { estatus: 'ACTIVO' } : {};
    const roles = await Rol.find(filter).sort({ nombre: 1 }).lean();

    const conteos = await Usuario.aggregate([
      { $group: { _id: '$id_rol', total: { $sum: 1 } } },
    ]);
    const conteoMap = new Map(conteos.map((c) => [c._id?.toString(), c.total]));

    const formatted = roles.map((r) => ({
      ...r,
      _id: r._id.toString(),
      usuariosCount: conteoMap.get(r._id.toString()) || 0,
    }));

    return NextResponse.json({ ok: true, roles: formatted });
  } catch (error) {
    console.error('Error en GET /api/roles:', error);
    return NextResponse.json({ ok: false, message: 'Error al obtener roles.' }, { status: 500 });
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
        { ok: false, message: 'Solo los administradores pueden crear roles.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await request.json();
    const nombreNorm = body?.nombre?.trim().toUpperCase().replace(/\s+/g, '_');

    if (!nombreNorm) {
      return NextResponse.json(
        { ok: false, message: 'El nombre del rol es obligatorio.' },
        { status: 400 }
      );
    }

    const existe = await Rol.findOne({ nombre: nombreNorm });
    if (existe) {
      return NextResponse.json(
        { ok: false, message: `El rol "${nombreNorm}" ya existe.` },
        { status: 409 }
      );
    }

    const rol = await Rol.create({
      nombre: nombreNorm,
      estatus: body?.estatus === 'INACTIVO' ? 'INACTIVO' : 'ACTIVO',
    });

    return NextResponse.json({ ok: true, rol }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/roles:', error);
    return NextResponse.json({ ok: false, message: 'Error al crear el rol.' }, { status: 500 });
  }
}
