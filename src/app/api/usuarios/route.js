import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import Usuario from '@/models/Usuario';
import Rol from '@/models/Rol';
import Propietario from '@/models/Propietario';
import InmueblePropietario from '@/models/InmueblePropietario';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== 'ADMINISTRADOR') {
      return NextResponse.json({ ok: false, message: 'Acceso denegado.' }, { status: 403 });
    }

    await connectDB();
    const filter = session.id_condominio ? { id_condominio: session.id_condominio } : {};

    const usuarios = await Usuario.find(filter)
      .select('-password')
      .populate({ path: 'id_rol', model: Rol, select: 'nombre estatus' })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = usuarios.map((u) => ({
      ...u,
      _id: u._id.toString(),
      id_condominio: u.id_condominio?.toString(),
      id_rol: u.id_rol ? { ...u.id_rol, _id: u.id_rol._id.toString() } : null,
    }));

    return NextResponse.json({ ok: true, usuarios: formatted });
  } catch (error) {
    console.error('Error en GET /api/usuarios:', error);
    return NextResponse.json({ ok: false, message: 'Error al obtener usuarios.' }, { status: 500 });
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
        { ok: false, message: 'Solo los administradores pueden crear usuarios.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await request.json();
    const { nombres, apellidos, email, telefono, password, id_rol, edificio, piso, apto } = body || {};

    if (!nombres?.trim() || !apellidos?.trim() || !email?.trim() || !password || !id_rol) {
      return NextResponse.json(
        { ok: false, message: 'Nombres, apellidos, correo, contraseña y rol son obligatorios.' },
        { status: 400 }
      );
    }

    const emailNorm = email.toLowerCase().trim();
    const existe = await Usuario.findOne({ email: emailNorm });
    if (existe) {
      return NextResponse.json(
        { ok: false, message: `Ya existe un usuario registrado con el correo ${emailNorm}.` },
        { status: 409 }
      );
    }

    const rol = await Rol.findById(id_rol);
    if (!rol || rol.estatus !== 'ACTIVO') {
      return NextResponse.json(
        { ok: false, message: 'El rol seleccionado no es válido o está inactivo.' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevoUsuario = await Usuario.create({
      id_condominio: session.id_condominio,
      nombres: nombres.trim(),
      apellidos: apellidos.trim(),
      email: emailNorm,
      telefono: telefono?.trim() || '',
      password: hashedPassword,
      id_rol: rol._id,
      estatus: 'ACTIVO',
      cambio_pass: false,
      creado_por: session.email,
      actualizado_por: session.email,
    });

    // Si el rol es PROPIETARIO, creamos su registro en Propietario (y en InmueblePropietario si indicó inmueble)
    if (rol.nombre === 'PROPIETARIO') {
      let propietario = await Propietario.findOne({
        id_condominio: session.id_condominio,
        email: emailNorm,
      });
      if (!propietario) {
        propietario = await Propietario.create({
          id_condominio: session.id_condominio,
          id_usuario: nuevoUsuario._id,
          nombres: nombres.trim(),
          apellidos: apellidos.trim(),
          email: emailNorm,
          telefono1: telefono?.trim() || '',
          estatus: 'ACTIVO',
          creado_por: session.email,
          actualizado_por: session.email,
        });
      } else if (!propietario.id_usuario) {
        propietario.id_usuario = nuevoUsuario._id;
        propietario.actualizado_por = session.email;
        await propietario.save();
      }

      if (edificio?.trim() && piso?.trim() && apto?.trim()) {
        await InmueblePropietario.create({
          id_condominio: session.id_condominio,
          id_propietario: propietario._id,
          edificio: edificio.trim(),
          piso: piso.trim(),
          apto: apto.trim(),
          estatus: 'ACTIVO',
          creado_por: session.email,
          actualizado_por: session.email,
        });
      }
    }

    const userObj = nuevoUsuario.toObject();
    delete userObj.password;

    return NextResponse.json({ ok: true, usuario: userObj }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/usuarios:', error);
    return NextResponse.json({ ok: false, message: 'Error al crear el usuario.' }, { status: 500 });
  }
}
