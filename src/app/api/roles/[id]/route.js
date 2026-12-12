import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Rol from '@/models/Rol';
import { getSessionUser } from '@/lib/auth';

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { ok: false, message: 'Solo los administradores pueden editar roles.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const rol = await Rol.findById(id);
    if (!rol) {
      return NextResponse.json({ ok: false, message: 'Rol no encontrado.' }, { status: 404 });
    }

    const body = await request.json();

    if (rol.nombre === 'ADMINISTRADOR' && body.estatus === 'INACTIVO') {
      return NextResponse.json(
        { ok: false, message: 'El rol ADMINISTRADOR no puede ser desactivado.' },
        { status: 400 }
      );
    }

    if (body.nombre !== undefined) {
      const nombreNorm = body.nombre.trim().toUpperCase().replace(/\s+/g, '_');
      if (!nombreNorm) {
        return NextResponse.json({ ok: false, message: 'Nombre inválido.' }, { status: 400 });
      }
      if (rol.nombre === 'ADMINISTRADOR' && nombreNorm !== 'ADMINISTRADOR') {
        return NextResponse.json(
          { ok: false, message: 'No se puede renombrar el rol ADMINISTRADOR.' },
          { status: 400 }
        );
      }
      const duplicado = await Rol.findOne({ nombre: nombreNorm, _id: { $ne: id } });
      if (duplicado) {
        return NextResponse.json(
          { ok: false, message: `Ya existe otro rol con el nombre "${nombreNorm}".` },
          { status: 409 }
        );
      }
      rol.nombre = nombreNorm;
    }

    if (body.estatus && ['ACTIVO', 'INACTIVO'].includes(body.estatus)) {
      rol.estatus = body.estatus;
    }

    await rol.save();
    return NextResponse.json({ ok: true, rol });
  } catch (error) {
    console.error('Error en PATCH /api/roles/[id]:', error);
    return NextResponse.json({ ok: false, message: 'Error al actualizar el rol.' }, { status: 500 });
  }
}
