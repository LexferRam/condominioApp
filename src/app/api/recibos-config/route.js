import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ConfRecibosCobros from '@/models/ConfRecibosCobros';
import ConceptosRecibo from '@/models/ConceptosRecibo';
import CategoriaConcepto from '@/models/CategoriaConcepto';
import TasaCambioDia from '@/models/TasaCambioDia';
import { getSessionUser } from '@/lib/auth';
import { ensureBaseData } from '@/lib/seedData';

const ADMIN_ROLES = ['ADMINISTRADOR', 'ADMINISTRADOR_DE_CONDOMINIO'];

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (!ADMIN_ROLES.includes(session.rol)) {
      return NextResponse.json({ ok: false, message: 'Acceso denegado.' }, { status: 403 });
    }

    await connectDB();
    const { condominio } = await ensureBaseData();
    const condominioId = session.id_condominio || condominio._id;

    const [configs, tasas, categoriasActivas] = await Promise.all([
      ConfRecibosCobros.find({ id_condominio: condominioId })
        .sort({ fecha_valida_inicio: -1, createdAt: -1 })
        .lean(),
      TasaCambioDia.find().sort({ fecha: -1 }).limit(10).lean(),
      CategoriaConcepto.find({ estatus: 'ACTIVO' }).sort({ codigoCategoria: 1, nombre: 1 }).lean(),
    ]);

    const configIds = configs.map((c) => c._id);
    const conceptos = configIds.length
      ? await ConceptosRecibo.find({ id_recibo_conf: { $in: configIds } })
          .populate({ path: 'id_categoria', model: CategoriaConcepto, select: 'codigoCategoria nombre estatus' })
          .sort({ pos_recibo: 1, createdAt: 1 })
          .lean()
      : [];

    const conceptosPorConf = new Map();
    for (const conc of conceptos) {
      const key = conc.id_recibo_conf.toString();
      if (!conceptosPorConf.has(key)) conceptosPorConf.set(key, []);
      conceptosPorConf.get(key).push({
        ...conc,
        _id: conc._id.toString(),
        id_concepto: conc.id_concepto?.toString() || conc._id.toString(),
        id_recibo_conf: key,
        id_categoria: conc.id_categoria
          ? { ...conc.id_categoria, _id: conc.id_categoria._id.toString() }
          : null,
      });
    }

    const formattedConfigs = configs.map((c) => {
      const id = c._id.toString();
      const lista = conceptosPorConf.get(id) || [];
      const totalDolar = lista.reduce((sum, item) => sum + Number(item.monto_dolar || 0), 0);
      return {
        ...c,
        _id: id,
        id_recibo_conf: c.id_recibo_conf?.toString() || id,
        id_condominio: c.id_condominio?.toString(),
        conceptos: lista,
        total_dolar: Math.round(totalDolar * 100) / 100,
      };
    });

    const formattedTasas = tasas.map((t) => ({
      ...t,
      _id: t._id.toString(),
    }));

    return NextResponse.json({
      ok: true,
      configuraciones: formattedConfigs,
      tasaActual: formattedTasas[0] || null,
      tasasRecientes: formattedTasas,
      categoriasActivas: categoriasActivas.map((cat) => ({
        ...cat,
        _id: cat._id.toString(),
      })),
    });
  } catch (error) {
    console.error('Error en GET /api/recibos-config:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al obtener la configuración de recibos.' },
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
        { ok: false, message: 'No tienes permisos para crear configuraciones.' },
        { status: 403 }
      );
    }

    await connectDB();
    const { condominio } = await ensureBaseData();
    const condominioId = session.id_condominio || condominio._id;
    const body = await request.json();

    if (!body?.fecha_valida_inicio) {
      return NextResponse.json(
        { ok: false, message: 'La fecha de inicio de vigencia es obligatoria.' },
        { status: 400 }
      );
    }

    const fechaValida = new Date(body.fecha_valida_inicio);
    if (Number.isNaN(fechaValida.getTime())) {
      return NextResponse.json(
        { ok: false, message: 'La fecha de inicio de vigencia no es válida.' },
        { status: 400 }
      );
    }

    const estatus = ['PENDIENTE', 'VIGENTE', 'CERRADO'].includes(body.estatus)
      ? body.estatus
      : 'PENDIENTE';

    if (estatus === 'VIGENTE') {
      await ConfRecibosCobros.updateMany(
        { id_condominio: condominioId, estatus: 'VIGENTE' },
        { $set: { estatus: 'CERRADO', actualizado_por: session.email } }
      );
    }

    const nueva = await ConfRecibosCobros.create({
      id_condominio: condominioId,
      moneda_base: body.moneda_base?.trim().toUpperCase() || 'USD',
      moneda_recibo: body.moneda_recibo?.trim().toUpperCase() || 'VES',
      fecha_valida_inicio: fechaValida,
      estatus,
      creado_por: session.email,
      actualizado_por: session.email,
    });

    return NextResponse.json({ ok: true, configuracion: nueva }, { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/recibos-config:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear la configuración de recibos.' },
      { status: 500 }
    );
  }
}
