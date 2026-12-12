import { NextResponse } from 'next/server';
import { ensureBaseData } from '@/lib/seedData';

export async function POST() {
  try {
    const result = await ensureBaseData();
    return NextResponse.json({
      ok: true,
      message: 'Datos base verificados/creados correctamente',
      condominio: result.condominio.nombre,
      adminEmail: result.admin.email,
      espacios: result.espaciosCount,
    });
  } catch (error) {
    console.error('Error en /api/seed:', error);
    return NextResponse.json(
      { ok: false, message: 'Error inicializando base de datos', error: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}
