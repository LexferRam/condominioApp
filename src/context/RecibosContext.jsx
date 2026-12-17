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

  function abrirAvisoPago(id) {
    const recibo = recibos.find((item) => item.id === id);
    if (!recibo || recibo.estatus !== 'PENDIENTE') return;
    setAviso({ recibo, enviado: false });
  }

  function confirmarAvisoPago() {
    if (!aviso?.recibo || aviso.enviado) return;
    const { recibo } = aviso;
    setRecibos((current) =>
      current.map((item) => (item.id === recibo.id ? { ...item, estatus: 'PAGO_AVISADO' } : item))
    );
    setNoticias((current) => [
      {
        id: `pago-${recibo.id}-${Date.now()}`,
        titulo: 'Pago avisado',
        mensaje: `Avisaste a la administración que el pago de ${recibo.titulo} ya fue realizado.`,
        fecha: fechaHoy(),
        leida: false,
      },
      ...current,
    ]);
    setAviso({ recibo, enviado: true });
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
          {aviso?.enviado ? 'Pago avisado' : 'Avisar pago'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {aviso?.enviado
              ? `Avisamos a la administración que el pago de ${aviso.recibo.titulo} ya fue realizado.`
              : `Indica que ya realizaste el pago de ${aviso?.recibo?.titulo || 'este recibo'} (${aviso?.recibo ? formatDolar(aviso.recibo.monto) : ''}). La administración lo revisará.`}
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
                Avisar pago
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
