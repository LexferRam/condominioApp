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

    const estatus = ['PENDIENTE', 'VIGENTE', 'CERRADO', 'ANULADO'].includes(body.estatus)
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

    // Agregar automáticamente los conceptos cuyo tipo_concepto sea POR_DEFECTO
    const configsCondominio = await ConfRecibosCobros.find({
      id_condominio: condominioId,
      _id: { $ne: nueva._id },
    })
      .sort({ fecha_valida_inicio: -1, createdAt: -1 })
      .select('_id')
      .lean();

    let plantilla = [];
    for (const prevConf of configsCondominio) {
      const encontrados = await ConceptosRecibo.find({
        id_recibo_conf: prevConf._id,
        tipo_concepto: { $in: ['POR_DEFECTO', 'DEFECTO'] },
      })
        .sort({ pos_recibo: 1, createdAt: 1 })
        .lean();
      if (encontrados.length > 0) {
        plantilla = encontrados;
        break;
      }
    }

    if (plantilla.length === 0) {
      const globales = await ConceptosRecibo.find({
        tipo_concepto: { $in: ['POR_DEFECTO', 'DEFECTO'] },
      })
        .sort({ createdAt: -1 })
        .lean();
      const vistos = new Set();
      for (const item of globales) {
        if (!vistos.has(item.cod_concepto)) {
          vistos.add(item.cod_concepto);
          plantilla.push(item);
        }
      }
      plantilla.sort((a, b) => (a.pos_recibo || 1) - (b.pos_recibo || 1));
    }

    let conceptosAgregados = 0;
    if (plantilla.length > 0) {
      const nuevosConceptos = plantilla.map((item, idx) => ({
        id_recibo_conf: nueva._id,
        id_categoria: item.id_categoria || null,
        cod_concepto: item.cod_concepto,
        nombre: item.nombre,
        descripcion: item.descripcion || '',
        monto_dolar: Number(item.monto_dolar || 0),
        tipo_concepto: 'POR_DEFECTO',
        pos_recibo: item.pos_recibo || idx + 1,
        creado_por: session.email,
        actualizado_por: session.email,
      }));
      await ConceptosRecibo.insertMany(nuevosConceptos);
      conceptosAgregados = nuevosConceptos.length;
    }

    return NextResponse.json(
      { ok: true, configuracion: nueva, conceptosAgregados },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error en POST /api/recibos-config:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al crear la configuración de recibos.' },
      { status: 500 }
    );
  }
}
