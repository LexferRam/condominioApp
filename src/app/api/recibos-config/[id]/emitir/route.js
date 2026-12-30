import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ConfRecibosCobros from '@/models/ConfRecibosCobros';
import ConceptosRecibo from '@/models/ConceptosRecibo';
import Propietario from '@/models/Propietario';
import TasaCambioDia from '@/models/TasaCambioDia';
import RecibosUsuario from '@/models/RecibosUsuario';
import { getNextSequence } from '@/models/Counter';
import { getSessionUser } from '@/lib/auth';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

export async function POST(_request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para emitir recibos.' },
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
    if (conf.estatus !== 'VIGENTE') {
      return NextResponse.json(
        { ok: false, message: 'Solo se pueden emitir recibos de una configuración VIGENTE.' },
        { status: 400 }
      );
    }

    const conceptos = await ConceptosRecibo.find({ id_recibo_conf: id }).sort({ pos_recibo: 1 });
    if (conceptos.length === 0) {
      return NextResponse.json(
        { ok: false, message: 'Agrega al menos un concepto antes de emitir los recibos.' },
        { status: 400 }
      );
    }

    const propietarios = await Propietario.find({
      id_condominio: conf.id_condominio,
      estatus: 'ACTIVO',
    });
    if (propietarios.length === 0) {
      return NextResponse.json(
        { ok: false, message: 'No hay propietarios activos en el condominio para emitir recibos.' },
        { status: 400 }
      );
    }

    const tasaDoc = await TasaCambioDia.findOne().sort({ fecha: -1 }).lean();
    const valorTasa = Number(tasaDoc?.valor_tasa || 1);
    const ahora = new Date();

    const docs = [];
    for (const prop of propietarios) {
      const nroRecibo = await getNextSequence('nro_recibo');
      for (const conc of conceptos) {
        const montoDolar = Number(conc.monto_dolar || 0);
        docs.push({
          id_recibo_conf: conf._id,
          id_propietario: prop._id,
          id_condominio: conf.id_condominio,
          id_concepto: conc._id,
          nro_recibo: nroRecibo,
          monto_pagar_dolar: montoDolar,
          monto_pagar_bs: Math.round(montoDolar * valorTasa * 100) / 100,
          tasa_emision: valorTasa,
          estatus: 'PENDIENTE',
          fecha_emision: ahora,
          creado_por: session.email,
          actualizado_por: session.email,
        });
      }
    }

    await RecibosUsuario.insertMany(docs);

    return NextResponse.json({
      ok: true,
      emitidos: propietarios.length,
      detalles: docs.length,
      message: `Se emitieron ${propietarios.length} recibos (${docs.length} líneas de concepto) a tasa ${valorTasa}.`,
    });
  } catch (error) {
    console.error('Error en POST /api/recibos-config/[id]/emitir:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al emitir los recibos.' },
      { status: 500 }
    );
  }
}
