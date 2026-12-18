'use client';

import { createContext, useContext, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { NOTICIAS_INICIALES, RECIBOS_INICIALES, formatDolar, resumenRecibos } from '@/lib/recibosDemo';

const RecibosContext = createContext(null);

function textoAviso(lista, enviado) {
  if (lista.length === 0) return '';
  const total = lista.reduce((sum, recibo) => sum + recibo.monto, 0);
  if (lista.length === 1) {
    const recibo = lista[0];
    return enviado
      ? `Avisamos a la administración que el pago de ${recibo.titulo} ya fue realizado.`
      : `Indica que ya realizaste el pago de ${recibo.titulo} (${formatDolar(recibo.monto)}). La administración lo revisará.`;
  }
  const meses = lista.map((recibo) => recibo.titulo.replace(/^Recibo /, '')).join(', ');
  return enviado
    ? `Avisamos a la administración que el pago de ${lista.length} recibos ya fue realizado.`
    : `Indica que ya realizaste el pago de ${lista.length} recibos (${formatDolar(total)}): ${meses}. La administración lo revisará.`;
}

function fechaHoy() {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());
}

export function RecibosProvider({ children }) {
  const [recibos, setRecibos] = useState(RECIBOS_INICIALES);
  const [noticias, setNoticias] = useState(NOTICIAS_INICIALES);
  const [aviso, setAviso] = useState(null);

  function abrirAvisoPago(ids) {
    const elegidos = (Array.isArray(ids) ? ids : [ids])
      .map((id) => recibos.find((item) => item.id === id))
      .filter((recibo) => recibo && recibo.estatus === 'PENDIENTE');
    if (elegidos.length === 0) return;
    setAviso({ recibos: elegidos, enviado: false });
  }

  function confirmarAvisoPago() {
    if (!aviso?.recibos?.length || aviso.enviado) return;
    const ids = new Set(aviso.recibos.map((recibo) => recibo.id));
    const varios = aviso.recibos.length > 1;
    setRecibos((current) =>
      current.map((item) => (ids.has(item.id) ? { ...item, estatus: 'PAGO_AVISADO' } : item))
    );
    setNoticias((current) => [
      {
        id: `pago-${[...ids].join('-')}-${Date.now()}`,
        titulo: 'Pago avisado',
        mensaje: varios
          ? `Avisaste a la administración que el pago de ${aviso.recibos.length} recibos ya fue realizado.`
          : `Avisaste a la administración que el pago de ${aviso.recibos[0].titulo} ya fue realizado.`,
        fecha: fechaHoy(),
        leida: false,
      },
      ...current,
    ]);
    setAviso({ recibos: aviso.recibos, enviado: true });
  }

  function registrarCobro(ids) {
    const elegidos = new Set(Array.isArray(ids) ? ids : [ids]);
    const fecha = fechaHoy();
    const cobrados = recibos.filter((recibo) => elegidos.has(recibo.id) && recibo.estatus !== 'PAGADO');
    if (cobrados.length === 0) return;
    setRecibos((current) => current.map((recibo) => (
      elegidos.has(recibo.id) && recibo.estatus !== 'PAGADO'
        ? { ...recibo, estatus: 'PAGADO', fechaPago: fecha }
        : recibo
    )));
    setNoticias((current) => [
      {
        id: `cobro-${cobrados.map((recibo) => recibo.id).join('-')}-${Date.now()}`,
        titulo: 'Pago registrado',
        mensaje: cobrados.length === 1
          ? `La administración registró el pago de ${cobrados[0].titulo}.`
          : `La administración registró el pago de ${cobrados.length} recibos.`,
        fecha,
        leida: false,
      },
      ...current,
    ]);
  }

  function marcarLeida(id) {
    setNoticias((current) =>
      current.map((noticia) => (noticia.id === id ? { ...noticia, leida: true } : noticia))
    );
  }

  const value = {
    recibos,
    noticias,
    pendientes: recibos.filter((recibo) => recibo.estatus !== 'PAGADO'),
    ultimoRecibo: recibos[0] || null,
    resumen: resumenRecibos(recibos),
    noLeidas: noticias.filter((noticia) => !noticia.leida).length,
    abrirAvisoPago,
    registrarCobro,
    marcarLeida,
  };

  return (
    <RecibosContext.Provider value={value}>
      {children}
      <Dialog
        open={Boolean(aviso)}
        onClose={() => setAviso(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {aviso?.enviado ? 'Pago avisado' : 'Notificar pago'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {textoAviso(aviso?.recibos || [], Boolean(aviso?.enviado))}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {aviso?.enviado ? (
            <Button variant="contained" onClick={() => setAviso(null)}>
              Cerrar
            </Button>
          ) : (
            <>
              <Button color="inherit" onClick={() => setAviso(null)}>
                Cancelar
              </Button>
              <Button variant="contained" onClick={confirmarAvisoPago}>
                Notificar pago
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </RecibosContext.Provider>
  );
}

export function useRecibos() {
  const value = useContext(RecibosContext);
  if (!value) {
    throw new Error('useRecibos debe usarse dentro de RecibosProvider');
  }
  return value;
}
