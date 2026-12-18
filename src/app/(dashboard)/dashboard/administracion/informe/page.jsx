'use client';

import Link from 'next/link';
import { Box, Button, Card, CardContent, Chip, Typography } from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import { useCuentas } from '@/context/CuentasContext';
import { formatDolar } from '@/lib/recibosDemo';

export default function InformeEdificioPage() {
  const { cuentas, resumen } = useCuentas();
  const ordenadas = [...cuentas].sort((a, b) => b.saldo - a.saldo);
  const tarjetas = [
    { key: 'deuda', label: 'Saldo deudor', valor: formatDolar(resumen.saldoDeudor), icon: AccountBalanceWalletOutlinedIcon },
    { key: 'avisos', label: 'Avisos', valor: String(resumen.avisos), icon: ReceiptLongOutlinedIcon },
    { key: 'conciliar', label: 'Por conciliar', valor: String(resumen.porConciliar), detalle: formatDolar(resumen.montoConciliar), icon: FactCheckOutlinedIcon },
    { key: 'favor', label: 'Saldos a favor', valor: formatDolar(resumen.saldoFavor), icon: SavingsOutlinedIcon },
  ];

  return (
    <Box>
      <PageHeroBanner
        title="Informe del edificio"
        subtitle="Saldos, avisos pendientes y la deuda de cada apartamento"
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        {tarjetas.map((tarjeta) => {
          const Icon = tarjeta.icon;
          return (
            <Card key={tarjeta.key}>
              <CardContent sx={{ p: 2.25 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.2, color: 'primary.main' }}>
                  <Icon sx={{ fontSize: 20 }} />
                  <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.04em', color: '#64748B' }}>
                    {tarjeta.label.toUpperCase()}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, color: '#064E78' }}>{tarjeta.valor}</Typography>
                {tarjeta.detalle ? (
                  <Typography variant="caption" color="text.secondary">{tarjeta.detalle} en revisión</Typography>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="h4" sx={{ mb: 0.5 }}>Análisis de deuda</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Apartamentos agrupados por la cantidad de avisos pendientes.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
            {resumen.tramos.map((tramo) => (
              <Box key={tramo.id}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.6 }}>
                  <Typography variant="body2" fontWeight={600}>{tramo.label}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {tramo.cantidad} · {tramo.porcentaje} %
                  </Typography>
                </Box>
                <Box sx={{ height: 8, borderRadius: 99, bgcolor: '#E2E8F0', overflow: 'hidden' }}>
                  <Box sx={{ width: `${tramo.porcentaje}%`, height: '100%', bgcolor: 'primary.main', borderRadius: 99 }} />
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      <Typography variant="h4" sx={{ mb: 2 }}>Cuentas por cobrar</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {ordenadas.map((cuenta) => {
          const aFavor = cuenta.saldo < 0;
          return (
            <Card key={cuenta.id}>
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
                  <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>{cuenta.propietario}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                    {cuenta.apartamento} · {cuenta.avisos} aviso{cuenta.avisos === 1 ? '' : 's'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, alignSelf: { xs: 'flex-end', sm: 'center' } }}>
                  {cuenta.porConciliar > 0 ? (
                    <Chip label="Por conciliar" size="small" sx={{ bgcolor: '#E0F2FE', color: '#0369A1', fontWeight: 700 }} />
                  ) : null}
                  <Typography sx={{ fontWeight: 700, color: aFavor ? '#1E7E34' : '#064E78' }}>
                    {cuenta.saldo === 0
                      ? 'Al día'
                      : aFavor
                        ? `A favor ${formatDolar(Math.abs(cuenta.saldo))}`
                        : formatDolar(cuenta.saldo)}
                  </Typography>
                  <Button component={Link} href={`/dashboard/administracion/informe/${cuenta.id}`} size="small" variant="outlined">
                    Ver
                  </Button>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
}
