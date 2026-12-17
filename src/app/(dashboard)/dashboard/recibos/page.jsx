'use client';

import Link from 'next/link';
import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import ReciboEstado from '@/components/recibos/ReciboEstado';
import { useRecibos } from '@/context/RecibosContext';
import { formatDolar } from '@/lib/recibosDemo';

const RESUMEN = [
  { key: 'cobroTotal', label: 'Cobro total', icon: AccountBalanceWalletOutlinedIcon },
  { key: 'pagosRegistrados', label: 'Pagos registrados', icon: PaymentsOutlinedIcon },
  { key: 'saldoFavor', label: 'Saldo a favor', icon: SavingsOutlinedIcon },
  { key: 'montoPagar', label: 'Monto a pagar', icon: ReceiptLongOutlinedIcon },
];

export default function EstadoCuentaPage() {
  const { pendientes, resumen, noLeidas, abrirAvisoPago } = useRecibos();
  const noticiaLabel = noLeidas === 1 ? '1 noticia' : `${noLeidas} noticias`;

  return (
    <Box>
      <PageHeroBanner
        title="Estado de cuenta"
        subtitle="Revisa lo pendiente y avisa cuando ya realizaste un pago"
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        {RESUMEN.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.key}>
              <CardContent sx={{ p: 2.25 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.2, color: 'primary.main' }}>
                  <Icon sx={{ fontSize: 20 }} />
                  <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.04em', color: '#64748B' }}>
                    {item.label.toUpperCase()}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, color: '#064E78' }}>
                  {formatDolar(resumen[item.key])}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Typography variant="h4">
          {`${pendientes.length} ${pendientes.length === 1 ? 'pendiente' : 'pendientes'} por pagar`}
        </Typography>
        <Button
          component={Link}
          href="/dashboard/notificaciones"
          startIcon={<NotificationsNoneOutlinedIcon />}
          sx={{ color: 'primary.main' }}
        >
          {noticiaLabel}
        </Button>
      </Box>

      {pendientes.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>No tienes recibos pendientes</Typography>
            <Typography variant="body2" color="text.secondary">
              Los pagos ya registrados aparecen en el historial.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {pendientes.map((recibo) => (
            <Card key={recibo.id}>
              <CardContent
                sx={{
                  p: 2.5,
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>{recibo.titulo}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.6 }}>
                    {recibo.apartamento} · Emitido {recibo.fechaEmision}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', alignSelf: { xs: 'flex-end', sm: 'center' } }}>
                  <Typography sx={{ fontWeight: 700, color: '#064E78' }}>{formatDolar(recibo.monto)}</Typography>
                  <ReciboEstado estatus={recibo.estatus} />
                  <Button component={Link} href={`/dashboard/recibos/${recibo.id}`} size="small" variant="outlined">
                    Ver
                  </Button>
                  {recibo.estatus === 'PENDIENTE' ? (
                    <Button size="small" variant="contained" onClick={() => abrirAvisoPago(recibo.id)}>
                      Avisar pago
                    </Button>
                  ) : null}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button component={Link} href="/dashboard/recibos/historial" variant="text">
          Ver historial de recibos
        </Button>
      </Box>
    </Box>
  );
}
