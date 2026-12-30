import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ConceptosRecibo from '@/models/ConceptosRecibo';
import ConfRecibosCobros from '@/models/ConfRecibosCobros';
import { getSessionUser } from '@/lib/auth';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para editar conceptos.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const concepto = await ConceptosRecibo.findById(id);
    if (!concepto) {
      return NextResponse.json({ ok: false, message: 'Concepto no encontrado.' }, { status: 404 });
    }

    const conf = await ConfRecibosCobros.findById(concepto.id_recibo_conf);
    if (conf?.estatus === 'CERRADO' || conf?.estatus === 'ANULADO') {
      return NextResponse.json(
        { ok: false, message: 'No se puede modificar un concepto de una configuración cerrada o anulada.' },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (body.cod_concepto !== undefined) {
      const codNorm = body.cod_concepto.trim().toUpperCase();
      if (!codNorm) {
        return NextResponse.json({ ok: false, message: 'Código inválido.' }, { status: 400 });
      }
      const duplicado = await ConceptosRecibo.exists({
        id_recibo_conf: concepto.id_recibo_conf,
        cod_concepto: codNorm,
        _id: { $ne: id },
      });
      if (duplicado) {
        return NextResponse.json(
          { ok: false, message: `Ya existe otro concepto con el código "${codNorm}".` },
          { status: 409 }
        );
      }
      concepto.cod_concepto = codNorm;
    }

    if (body.nombre !== undefined) {
      if (!body.nombre.trim()) {
        return NextResponse.json({ ok: false, message: 'Nombre obligatorio.' }, { status: 400 });
      }
      concepto.nombre = body.nombre.trim();
    }
    if (body.id_categoria !== undefined) {
      concepto.id_categoria = body.id_categoria || null;
    }
    if (body.descripcion !== undefined) concepto.descripcion = body.descripcion?.trim() || '';
    if (body.monto_dolar !== undefined) {
      concepto.monto_dolar = Math.max(0, Number(body.monto_dolar) || 0);
    }
    if (
      body.tipo_concepto
      && ['POR_DEFECTO', 'EXTRAORDINARIO', 'CUOTA_ESPECIAL', 'FONDOS'].includes(body.tipo_concepto)
    ) {
      concepto.tipo_concepto = body.tipo_concepto;
    }
    if (body.pos_recibo !== undefined) {
      concepto.pos_recibo = Math.max(1, Number(body.pos_recibo) || 1);
    }

    concepto.actualizado_por = session.email;
    await concepto.save();

    return NextResponse.json({ ok: true, concepto });
  } catch (error) {
    console.error('Error en PATCH /api/conceptos-recibo/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al actualizar el concepto.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para eliminar conceptos.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const concepto = await ConceptosRecibo.findById(id);
    if (!concepto) {
      return NextResponse.json({ ok: false, message: 'Concepto no encontrado.' }, { status: 404 });
    }

    const conf = await ConfRecibosCobros.findById(concepto.id_recibo_conf);
    if (conf?.estatus === 'CERRADO' || conf?.estatus === 'ANULADO') {
      return NextResponse.json(
        { ok: false, message: 'No se puede eliminar un concepto de una configuración cerrada o anulada.' },
        { status: 400 }
      );
    }

    await ConceptosRecibo.findByIdAndDelete(id);
    return NextResponse.json({ ok: true, message: 'Concepto eliminado correctamente.' });
  } catch (error) {
    console.error('Error en DELETE /api/conceptos-recibo/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al eliminar el concepto.' },
      { status: 500 }
    );
  }
}
