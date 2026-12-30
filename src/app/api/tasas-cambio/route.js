import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import TasaCambioDia from '@/models/TasaCambioDia';
import { getSessionUser } from '@/lib/auth';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }

    await connectDB();
    const tasas = await TasaCambioDia.find().sort({ fecha: -1 }).limit(10).lean();
    return NextResponse.json({
      ok: true,
      tasaActual: tasas[0] || null,
      tasasRecientes: tasas.map((t) => ({ ...t, _id: t._id.toString() })),
    });
  } catch (error) {
    console.error('Error en GET /api/tasas-cambio:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al consultar la tasa de cambio.' },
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
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json(
        { ok: false, message: 'No tienes permisos para actualizar la tasa de cambio.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await request.json();
    const valor = Number(body?.valor_tasa);
    if (!Number.isFinite(valor) || valor <= 0) {
      return NextResponse.json(
        { ok: false, message: 'El valor de la tasa debe ser mayor a 0.' },
        { status: 400 }
      );
    }

    const rawDate = body?.fecha ? new Date(body.fecha) : new Date();
    if (Number.isNaN(rawDate.getTime())) {
      return NextResponse.json({ ok: false, message: 'Fecha inválida.' }, { status: 400 });
    }
    const fechaUtc = new Date(
      Date.UTC(rawDate.getUTCFullYear(), rawDate.getUTCMonth(), rawDate.getUTCDate())
    );

    const tasa = await TasaCambioDia.findOneAndUpdate(
      { fecha: fechaUtc },
      {
        $set: {
          valor_tasa: valor,
          actualizado_por: session.email,
        },
        $setOnInsert: {
          fecha: fechaUtc,
          creado_por: session.email,
        },
      },
      { new: true, upsert: true }
    );

    return NextResponse.json({ ok: true, tasa }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/tasas-cambio:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al guardar la tasa de cambio.' },
      { status: 500 }
    );
  }
}
