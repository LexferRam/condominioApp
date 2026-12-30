import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import CategoriaConcepto from '@/models/CategoriaConcepto';
import ConceptosRecibo from '@/models/ConceptosRecibo';
import { getSessionUser } from '@/lib/auth';

const PERMITTED_ROLE = 'ADMINISTRADOR_DE_CONDOMINIO';

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ ok: false, message: 'No autorizado' }, { status: 401 });
    }
    if (session.rol !== PERMITTED_ROLE) {
      return NextResponse.json(
        { ok: false, message: 'Solo el Administrador de Condominio puede editar categorías.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const categoria = await CategoriaConcepto.findById(id);
    if (!categoria) {
      return NextResponse.json(
        { ok: false, message: 'Categoría no encontrada.' },
        { status: 404 }
      );
    }

    const body = await request.json();

    if (body.codigoCategoria !== undefined) {
      const codNorm = body.codigoCategoria.trim().toUpperCase();
      if (!codNorm) {
        return NextResponse.json({ ok: false, message: 'Código inválido.' }, { status: 400 });
      }
      const duplicado = await CategoriaConcepto.exists({
        codigoCategoria: codNorm,
        _id: { $ne: id },
      });
      if (duplicado) {
        return NextResponse.json(
          { ok: false, message: `Ya existe otra categoría con el código "${codNorm}".` },
          { status: 409 }
        );
      }
      categoria.codigoCategoria = codNorm;
    }

    if (body.nombre !== undefined) {
      if (!body.nombre.trim()) {
        return NextResponse.json(
          { ok: false, message: 'El nombre de la categoría es obligatorio.' },
          { status: 400 }
        );
      }
      categoria.nombre = body.nombre.trim();
    }

    if (body.descripcion !== undefined) {
      categoria.descripcion = body.descripcion?.trim() || '';
    }
    if (body.estatus && ['ACTIVO', 'INACTIVO'].includes(body.estatus)) {
      categoria.estatus = body.estatus;
    }

    categoria.actualizado_por = session.email;
    await categoria.save();

    return NextResponse.json({ ok: true, categoria });
  } catch (error) {
    console.error('Error en PATCH /api/categorias-conceptos/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al actualizar la categoría.' },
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
    if (session.rol !== PERMITTED_ROLE) {
      return NextResponse.json(
        { ok: false, message: 'Solo el Administrador de Condominio puede eliminar categorías.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    await connectDB();

    const categoria = await CategoriaConcepto.findById(id);
    if (!categoria) {
      return NextResponse.json(
        { ok: false, message: 'Categoría no encontrada.' },
        { status: 404 }
      );
    }

    const enUso = await ConceptosRecibo.countDocuments({ id_categoria: id });
    if (enUso > 0) {
      categoria.estatus = 'INACTIVO';
      categoria.actualizado_por = session.email;
      await categoria.save();
      return NextResponse.json({
        ok: true,
        softDeleted: true,
        message: 'La categoría tiene conceptos asociados; se marcó como INACTIVA.',
      });
    }

    await CategoriaConcepto.findByIdAndDelete(id);
    return NextResponse.json({
      ok: true,
      softDeleted: false,
      message: 'Categoría eliminada correctamente.',
    });
  } catch (error) {
    console.error('Error en DELETE /api/categorias-conceptos/[id]:', error);
    return NextResponse.json(
      { ok: false, message: 'Error al eliminar la categoría.' },
      { status: 500 }
    );
  }
}
