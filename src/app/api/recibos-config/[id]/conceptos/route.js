import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ConfRecibosCobros from '@/models/ConfRecibosCobros';
import ConceptosRecibo from '@/models/ConceptosRecibo';
import CategoriaConcepto from '@/models/CategoriaConcepto';
import { getSessionUser } from '@/lib/auth';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

async function generarCodigoPorCategoria(categoria) {
  const prefix = categoria.codigoCategoria.trim().toUpperCase();
  const existentes = await ConceptosRecibo.find({ id_categoria: categoria._id })
    .select('cod_concepto')
    .lean();

  let maxNum = 0;
  const regex = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-(\\d+)$`);
  for (const item of existentes) {
    const match = (item.cod_concepto || '').match(regex);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }

  let nextNum = Math.max(maxNum, existentes.length) + 1;
  let candidate = `${prefix}-${String(nextNum).padStart(3, '0')}`;
  while (await ConceptosRecibo.exists({ cod_concepto: candidate })) {
    nextNum += 1;
    candidate = `${prefix}-${String(nextNum).padStart(3, '0')}`;
  }
  return candidate;
}

export async function GET(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json({ ok: false, message: 'Acceso denegado.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const idCategoria = searchParams.get('id_categoria');
    if (!idCategoria) {
      return NextResponse.json(
        { ok: false, message: 'Debe indicar una categoría.' },
        { status: 400 }
      );
    }

    await connectDB();
    await params;
    const categoria = await CategoriaConcepto.findById(idCategoria).lean();
    if (!categoria) {
      return NextResponse.json(
        { ok: false, message: 'Categoría no encontrada.' },
        { status: 404 }
      );
    }

    const codigoSugerido = await generarCodigoPorCategoria(categoria);
    return NextResponse.json({ ok: true, cod_concepto: codigoSugerido });
  } catch (error) {
    console.error('Error en GET /api/recibos-config/[id]/conceptos:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al generar el código del concepto.' },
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
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para agregar conceptos.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const conf = await ConfRecibosCobros.findById(id);
    if (!conf) {
      return NextResponse.json(
        { ok: false, message: 'Configuración de recibo no encontrada.' },
        { status: 404 }
      );
    }
    if (conf.estatus === 'CERRADO') {
      return NextResponse.json(
        { ok: false, message: 'No se pueden agregar conceptos a una configuración cerrada.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    if (!body?.id_categoria || !body?.nombre?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'La categoría y el nombre del concepto son obligatorios.' },
        { status: 400 }
      );
    }

    const categoria = await CategoriaConcepto.findById(body.id_categoria).lean();
    if (!categoria) {
      return NextResponse.json(
        { ok: false, message: 'La categoría seleccionada no existe.' },
        { status: 404 }
      );
    }

    const codNorm = await generarCodigoPorCategoria(categoria);

    const concepto = await ConceptosRecibo.create({
      id_recibo_conf: id,
      id_categoria: categoria._id,
      cod_concepto: codNorm,
      nombre: body.nombre.trim(),
      descripcion: body.descripcion?.trim() || '',
      monto_dolar: Math.max(0, Number(body.monto_dolar) || 0),
      tipo_concepto: ['DEFECTO', 'EXTRAORDINARIO', 'CUOTA_ESPECIAL', 'FONDOS'].includes(body.tipo_concepto)
        ? body.tipo_concepto
        : 'DEFECTO',
      pos_recibo: Math.max(1, Number(body.pos_recibo) || 1),
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json({ ok: true, concepto }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/recibos-config/[id]/conceptos:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear el concepto del recibo.' },
      { status: 500 }
    );
  }
}
