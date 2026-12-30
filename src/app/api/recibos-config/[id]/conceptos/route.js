import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ConfRecibosCobros from '@/models/ConfRecibosCobros';
import ConceptosRecibo from '@/models/ConceptosRecibo';
import { getSessionUser } from '@/lib/auth';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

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
    if (!body?.cod_concepto?.trim() || !body?.nombre?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'Código y nombre del concepto son obligatorios.' },
        { status: 400 }
      );
    }

    const codNorm = body.cod_concepto.trim().toUpperCase();
    const duplicado = await ConceptosRecibo.exists({
      id_recibo_conf: id,
      cod_concepto: codNorm,
    });
    if (duplicado) {
      return NextResponse.json(
        { ok: false, message: `Ya existe un concepto con el código "${codNorm}" en este período.` },
        { status: 409 }
      );
    }

    const concepto = await ConceptosRecibo.create({
      id_recibo_conf: id,
      id_categoria: body.id_categoria || null,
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
