'use client';

import { Chip } from '@mui/material';
import { ESTADO_RECIBO } from '@/lib/recibosDemo';

export default function ReciboEstado({ estatus }) {
  const estado = ESTADO_RECIBO[estatus] || ESTADO_RECIBO.PENDIENTE;
  return (
    <Chip
      label={estado.label}
      size="small"
      sx={{ bgcolor: estado.bgcolor, color: estado.color, fontWeight: 700 }}
    />
  );
}
