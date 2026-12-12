import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import Usuario from '@/models/Usuario';
import Rol from '@/models/Rol';
import Condominio from '@/models/Condominio';
import { ensureBaseData } from '@/lib/seedData';
import { AUTH_COOKIE_NAME, signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();
    // Asegura que el usuario administrador base y los espacios existan en la primera ejecución
    await ensureBaseData();

    const body = await request.json();
    const { email, password } = body || {};

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: 'Debe ingresar correo electrónico y contraseña.' },
        { status: 400 }
      );
    }

    const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() })
      .populate({ path: 'id_rol', model: Rol })
      .populate({ path: 'id_condominio', model: Condominio });

    if (!usuario) {
      return NextResponse.json(
        { ok: false, message: 'Credenciales inválidas.' },
        { status: 401 }
      );
    }

    if (usuario.estatus !== 'ACTIVO') {
      return NextResponse.json(
        { ok: false, message: 'El usuario se encuentra inactivo o bloqueado.' },
        { status: 403 }
      );
    }

    const passwordValida = await bcrypt.compare(password, usuario.password);
    if (!passwordValida) {
      return NextResponse.json(
        { ok: false, message: 'Credenciales inválidas.' },
        { status: 401 }
      );
    }

    const userPayload = {
      id: usuario._id.toString(),
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      email: usuario.email,
      rol: usuario.id_rol?.nombre || 'PROPIETARIO',
      id_condominio: usuario.id_condominio?._id?.toString() || '',
      condominioNombre: usuario.id_condominio?.nombre || 'Condominio Residencial',
    };

    const token = await signToken(userPayload);

    const response = NextResponse.json({
      ok: true,
      user: userPayload,
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      secure: process.env.NODE_ENV === 'production',
    });

    return response;
  } catch (error) {
    console.error('Error en POST /api/auth/login:', error);
    return NextResponse.json(
      { ok: false, message: 'Error interno al iniciar sesión.' },
      { status: 500 }
    );
  }
}
