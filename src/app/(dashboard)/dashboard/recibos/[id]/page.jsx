'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import ReciboEstado from '@/components/recibos/ReciboEstado';
import { useAuth } from '@/context/AuthContext';
import { useRecibos } from '@/context/RecibosContext';
import { CONDOMINIO_AVISO, formatDolar, formatPercent } from '@/lib/recibosDemo';

const headerCell = {
  fontSize: '0.72rem',
  fontWeight: 700,
  letterSpacing: '0.04em',
  color: '#475569',
  textTransform: 'uppercase',
};

const moneyCell = {
  fontWeight: 700,
  color: '#064E78',
  textAlign: 'right',
  whiteSpace: 'nowrap',
};

export default function ReciboDetallePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { recibos, abrirAvisoPago } = useRecibos();
  const recibo = recibos.find((item) => item.id === id);
  const nombre = user ? `${user.nombres} ${user.apellidos}` : 'Propietario';

  if (!recibo) {
    return (
      <Box>
        <PageHeroBanner title="Aviso de cobro" subtitle="No encontramos este recibo" />
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>Este recibo no está en tu cuenta</Typography>
            <Button component={Link} href="/dashboard/recibos" variant="contained" sx={{ mt: 2 }}>
              Volver al estado de cuenta
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  const subtotal = recibo.conceptos.reduce((sum, concepto) => sum + concepto.monto, 0);
  const totalEdificio = recibo.conceptos.reduce((sum, concepto) => sum + concepto.montoEdificio, 0);

  return (
    <Box>
      <PageHeroBanner title="Aviso de cobro" subtitle={recibo.titulo} />

      <Button component={Link} href="/dashboard/recibos" startIcon={<ArrowBackIcon />} sx={{ mb: 2, color: 'text.secondary' }}>
        Estado de cuenta
      </Button>

      <Card>
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap', mb: 3 }}>
            <Box sx={{ maxWidth: 460 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.08em', color: 'primary.main' }}>
                AVISO DE COBRO
              </Typography>
              <Typography variant="h3" sx={{ mt: 0.8 }}>{CONDOMINIO_AVISO.nombre}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8 }}>{CONDOMINIO_AVISO.rif}</Typography>
              <Typography variant="body2" color="text.secondary">{CONDOMINIO_AVISO.direccion}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Emisión {recibo.fechaEmision}
                {recibo.fechaPago ? ` · Pago ${recibo.fechaPago}` : ''}
              </Typography>
            </Box>
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <ReciboEstado estatus={recibo.estatus} />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1.5 }}>
                Correspondiente a
              </Typography>
              <Typography variant="h4">{nombre}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>{recibo.apartamento}</Typography>
            </Box>
          </Box>

          <Typography variant="h3" sx={{ mb: 0.6 }}>{recibo.titulo}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Distribución: alícuota {formatPercent(recibo.alicuota)} · Base {formatPercent(recibo.baseAlicuota)}
          </Typography>

          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ minWidth: 560 }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(180px, 1fr) 160px 130px',
                  gap: 1.5,
                  px: 1.5,
                  py: 1.1,
                  borderRadius: '12px 12px 0 0',
                  bgcolor: '#E7F3FA',
                }}
              >
                <Typography sx={headerCell}>Concepto</Typography>
                <Typography sx={{ ...headerCell, textAlign: 'right' }}>Monto del edificio</Typography>
                <Typography sx={{ ...headerCell, textAlign: 'right' }}>Tu parte</Typography>
              </Box>

              {recibo.conceptos.map((concepto) => (
                <Box
                  key={concepto.descripcion}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(180px, 1fr) 160px 130px',
                    gap: 1.5,
                    px: 1.5,
                    py: 1.25,
                    borderBottom: '1px solid #E2E8F0',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2">{concepto.descripcion}</Typography>
                  <Typography variant="body2" sx={{ textAlign: 'right', color: 'text.secondary' }}>
                    {formatDolar(concepto.montoEdificio)}
                  </Typography>
                  <Typography variant="body2" sx={moneyCell}>{formatDolar(concepto.monto)}</Typography>
                </Box>
              ))}

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(180px, 1fr) 160px 130px',
                  gap: 1.5,
                  px: 1.5,
                  py: 1.4,
                  bgcolor: '#F8FBFF',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 700 }}>Total general</Typography>
                <Typography variant="body2" sx={moneyCell}>{formatDolar(totalEdificio)}</Typography>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary" display="block">Subtotal a pagar</Typography>
                  <Typography variant="body2" sx={moneyCell}>{formatDolar(subtotal)}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          <Typography variant="h4" sx={{ mt: 3, mb: 1.2 }}>Adicionales</Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Box sx={{ minWidth: 560 }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(180px, 1fr) 80px 140px 130px',
                  gap: 1.5,
                  px: 1.5,
                  py: 1.1,
                  borderRadius: '12px 12px 0 0',
                  bgcolor: '#E7F3FA',
                }}
              >
                <Typography sx={headerCell}>Concepto</Typography>
                <Typography sx={{ ...headerCell, textAlign: 'right' }}>%</Typography>
                <Typography sx={{ ...headerCell, textAlign: 'right' }}>Base</Typography>
                <Typography sx={{ ...headerCell, textAlign: 'right' }}>Tu parte</Typography>
              </Box>
              {recibo.adicionales.map((adicional) => (
                <Box
                  key={adicional.descripcion}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(180px, 1fr) 80px 140px 130px',
                    gap: 1.5,
                    px: 1.5,
                    py: 1.25,
                    borderBottom: '1px solid #E2E8F0',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2">{adicional.descripcion}</Typography>
                  <Typography variant="body2" sx={{ textAlign: 'right' }}>{formatPercent(adicional.porcentaje)}</Typography>
                  <Typography variant="body2" sx={{ textAlign: 'right', color: 'text.secondary' }}>
                    {formatDolar(adicional.base)}
                  </Typography>
                  <Typography variant="body2" sx={moneyCell}>{formatDolar(adicional.monto)}</Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              mt: 2.5,
              px: 1.5,
              py: 1.6,
              borderRadius: '14px',
              bgcolor: '#E7F3FA',
            }}
          >
            <Typography variant="h4">Total a pagar</Typography>
            <Typography sx={{ fontSize: '1.45rem', fontWeight: 700, color: '#064E78' }}>
              {formatDolar(recibo.monto)}
            </Typography>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>
            {recibo.observaciones}
          </Typography>

          {recibo.estatus === 'PENDIENTE' ? (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
              <Button variant="contained" onClick={() => abrirAvisoPago(recibo.id)}>
                Notificar pago
              </Button>
            </Box>
          ) : null}
        </CardContent>
      </Card>
    </Box>
  );
}
