import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import CategoriaConcepto from '@/models/CategoriaConcepto';
import { getSessionUser } from '@/lib/auth';

const PERMITTED_ROLE = 'ADMINISTRADOR_DE_CONDOMINIO';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== PERMITTED_ROLE) {
      return NextResponse.json(
        { ok: false, message: 'Solo el Administrador de Condominio tiene acceso.' },
        { status: 403 }
      );
    }

    await connectDB();
    const categorias = await CategoriaConcepto.find()
      .sort({ codigoCategoria: 1, nombre: 1 })
      .lean();

    return NextResponse.json({
      ok: true,
      categorias: categorias.map((c) => ({
        ...c,
        _id: c._id.toString(),
        id_categoria: c.id_categoria?.toString() || c._id.toString(),
      })),
    });
  } catch (error) {
    console.error('Error en GET /api/categorias-conceptos:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al obtener las categorías de conceptos.' },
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
    if (session.rol !== PERMITTED_ROLE) {
      return NextResponse.json(
        { ok: false, message: 'Solo el Administrador de Condominio puede crear categorías.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await request.json();

    if (!body?.codigoCategoria?.trim() || !body?.nombre?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'El código y nombre de la categoría son obligatorios.' },
        { status: 400 }
      );
    }

    const codNorm = body.codigoCategoria.trim().toUpperCase();
    const existe = await CategoriaConcepto.exists({ codigoCategoria: codNorm });
    if (existe) {
      return NextResponse.json(
        { ok: false, message: `Ya existe una categoría con el código "${codNorm}".` },
        { status: 409 }
      );
    }

    const categoria = await CategoriaConcepto.create({
      codigoCategoria: codNorm,
      nombre: body.nombre.trim(),
      descripcion: body.descripcion?.trim() || '',
      estatus: body.estatus === 'INACTIVO' ? 'INACTIVO' : 'ACTIVO',
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json({ ok: true, categoria }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/categorias-conceptos:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear la categoría de concepto.' },
      { status: 500 }
    );
  }
}
