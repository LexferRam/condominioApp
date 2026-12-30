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
    const existentesParam = searchParams.get('existentes') === 'true';

    await connectDB();
    const { id } = await params;

    if (existentesParam) {
      const enConfigActual = await ConceptosRecibo.find({ id_recibo_conf: id })
        .select('cod_concepto')
        .lean();
      const codigosActuales = new Set(enConfigActual.map((c) => c.cod_concepto));

      const todos = await ConceptosRecibo.find()
        .populate({ path: 'id_categoria', model: CategoriaConcepto, select: 'codigoCategoria nombre' })
        .sort({ createdAt: -1 })
        .lean();

      const unicos = [];
      const vistos = new Set();
      for (const item of todos) {
        if (!item.cod_concepto || vistos.has(item.cod_concepto) || codigosActuales.has(item.cod_concepto)) {
          continue;
        }
        vistos.add(item.cod_concepto);
        unicos.push({
          ...item,
          _id: item._id.toString(),
          id_categoria: item.id_categoria
            ? { ...item.id_categoria, _id: item.id_categoria._id.toString() }
            : null,
        });
      }

      return NextResponse.json({ ok: true, conceptosExistentes: unicos });
    }

    if (!idCategoria) {
      return NextResponse.json(
        { ok: false, message: 'Debe indicar una categoría.' },
        { status: 400 }
      );
    }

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
    if (conf.estatus === 'CERRADO' || conf.estatus === 'ANULADO') {
      return NextResponse.json(
        { ok: false, message: 'No se pueden agregar conceptos a una configuración cerrada o anulada.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    if (!body?.nombre?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'El nombre del concepto son obligatorios.' },
        { status: 400 }
      );
    }

    let categoriaId = null;
    let codNorm = '';

    if (body.modo === 'EXISTENTE') {
      if (!body.cod_concepto?.trim()) {
        return NextResponse.json(
          { ok: false, message: 'El código del concepto existente es obligatorio.' },
          { status: 400 }
        );
      }
      codNorm = body.cod_concepto.trim().toUpperCase();
      const duplicado = await ConceptosRecibo.exists({
        id_recibo_conf: id,
        cod_concepto: codNorm,
      });
      if (duplicado) {
        return NextResponse.json(
          { ok: false, message: `El concepto "${codNorm}" ya está agregado en este período.` },
          { status: 409 }
        );
      }
      if (body.id_categoria) {
        const categoria = await CategoriaConcepto.findById(body.id_categoria).lean();
        if (categoria) categoriaId = categoria._id;
      }
    } else {
      if (!body?.id_categoria) {
        return NextResponse.json(
          { ok: false, message: 'La categoría es obligatoria para un concepto nuevo.' },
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
      categoriaId = categoria._id;
      codNorm = await generarCodigoPorCategoria(categoria);
    }

    const concepto = await ConceptosRecibo.create({
      id_recibo_conf: id,
      id_categoria: categoriaId,
      cod_concepto: codNorm,
      nombre: body.nombre.trim(),
      descripcion: body.descripcion?.trim() || '',
      monto_dolar: Math.max(0, Number(body.monto_dolar) || 0),
      tipo_concepto: ['POR_DEFECTO', 'EXTRAORDINARIO', 'CUOTA_ESPECIAL', 'FONDOS'].includes(body.tipo_concepto)
        ? body.tipo_concepto
        : 'POR_DEFECTO',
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
