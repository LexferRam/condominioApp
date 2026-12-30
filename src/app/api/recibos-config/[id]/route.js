import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ConfRecibosCobros from '@/models/ConfRecibosCobros';
import ConceptosRecibo from '@/models/ConceptosRecibo';
import RecibosUsuario from '@/models/RecibosUsuario';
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
        { ok: false, message: 'No tienes permisos para editar configuraciones.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const conf = await ConfRecibosCobros.findById(id);
    if (!conf) {
      return NextResponse.json(
        { ok: false, message: 'Configuración no encontrada.' },
        { status: 404 }
      );
    }

    const body = await request.json();

    if (body.moneda_base !== undefined) {
      conf.moneda_base = body.moneda_base.trim().toUpperCase() || 'USD';
    }
    if (body.moneda_recibo !== undefined) {
      conf.moneda_recibo = body.moneda_recibo.trim().toUpperCase() || 'VES';
    }
    if (body.fecha_valida_inicio !== undefined) {
      const f = new Date(body.fecha_valida_inicio);
      if (Number.isNaN(f.getTime())) {
        return NextResponse.json({ ok: false, message: 'Fecha inválida.' }, { status: 400 });
      }
      conf.fecha_valida_inicio = f;
    }

    if (body.estatus && ['PENDIENTE', 'VIGENTE', 'CERRADO', 'ANULADO'].includes(body.estatus)) {
      if (body.estatus === 'VIGENTE' && conf.estatus !== 'VIGENTE') {
        await ConfRecibosCobros.updateMany(
          { id_condominio: conf.id_condominio, estatus: 'VIGENTE', _id: { $ne: conf._id } },
          { $set: { estatus: 'CERRADO', actualizado_por: session.email } }
        );
      }
      conf.estatus = body.estatus;
    }

    conf.actualizado_por = session.email;
    await conf.save();

    return NextResponse.json({ ok: true, configuracion: conf });
  } catch (error) {
    console.error('Error en PATCH /api/recibos-config/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al actualizar la configuración.' },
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
        { ok: false, message: 'No tienes permisos para eliminar configuraciones.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const conf = await ConfRecibosCobros.findById(id);
    if (!conf) {
      return NextResponse.json(
        { ok: false, message: 'Configuración no encontrada.' },
        { status: 404 }
      );
    }

    const recibosCount = await RecibosUsuario.countDocuments({ id_recibo_conf: id });
    if (recibosCount > 0) {
      return NextResponse.json(
        {
          ok: false,
          message: 'No se puede eliminar una configuración que ya tiene recibos emitidos.',
        },
        { status: 400 }
      );
    }

    await ConceptosRecibo.deleteMany({ id_recibo_conf: id });
    await ConfRecibosCobros.findByIdAndDelete(id);

    return NextResponse.json({ ok: true, message: 'Configuración eliminada correctamente.' });
  } catch (error) {
    console.error('Error en DELETE /api/recibos-config/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al eliminar la configuración.' },
      { status: 500 }
    );
  }
}
