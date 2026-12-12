import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import Usuario from '@/models/Usuario';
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
        { ok: false, message: 'Solo los administradores pueden editar usuarios.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const usuario = await Usuario.findById(id);
    if (!usuario) {
      return NextResponse.json({ ok: false, message: 'Usuario no encontrado.' }, { status: 404 });
    }

    const body = await request.json();

    if (usuario._id.toString() === session.id && body.estatus && body.estatus !== 'ACTIVO') {
      return NextResponse.json(
        { ok: false, message: 'No puedes desactivar tu propio usuario en sesión.' },
        { status: 400 }
      );
    }

    if (body.nombres !== undefined) usuario.nombres = body.nombres.trim();
    if (body.apellidos !== undefined) usuario.apellidos = body.apellidos.trim();
    if (body.telefono !== undefined) usuario.telefono = body.telefono.trim();

    if (body.id_rol) {
      const rol = await Rol.findById(body.id_rol);
      if (!rol) {
        return NextResponse.json({ ok: false, message: 'Rol no válido.' }, { status: 400 });
      }
      usuario.id_rol = rol._id;
    }

    if (body.estatus && ['ACTIVO', 'INACTIVO', 'BLOQUEADO'].includes(body.estatus)) {
      usuario.estatus = body.estatus;
      usuario.fecha_estatus = new Date();
    }

    if (body.password && body.password.trim().length >= 6) {
      usuario.password = await bcrypt.hash(body.password.trim(), 10);
    }

    usuario.actualizado_por = session.email;
    await usuario.save();

    const result = usuario.toObject();
    delete result.password;

    return NextResponse.json({ ok: true, usuario: result });
  } catch (error) {
    console.error('Error en PATCH /api/usuarios/[id]:', error);
    return NextResponse.json({ ok: false, message: 'Error al actualizar el usuario.' }, { status: 500 });
  }
}
