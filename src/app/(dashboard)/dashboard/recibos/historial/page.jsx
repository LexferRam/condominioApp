'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Button, Card, CardContent, Tab, Tabs, Typography } from '@mui/material';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import ReciboEstado from '@/components/recibos/ReciboEstado';
import { useRecibos } from '@/context/RecibosContext';
import { formatDolar } from '@/lib/recibosDemo';

const VACIOS = {
  creditos: {
    titulo: 'No hay notas de crédito',
    texto: 'Cuando la administración emita una nota de crédito, aparecerá aquí.',
  },
  movimientos: {
    titulo: 'No hay movimientos',
    texto: 'Los movimientos de tu cuenta se mostrarán en esta lista.',
  },
};

export default function HistorialRecibosPage() {
  const { recibos } = useRecibos();
  const [tab, setTab] = useState('recibos');

  return (
    <Box>
      <PageHeroBanner
        title="Recibos"
        subtitle="Últimos meses de tu apartamento"
      />

      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        sx={{ bgcolor: '#FFFFFF', borderRadius: 3, px: 1, border: '1px solid #E2E8F0', mb: 3, width: 'fit-content', maxWidth: '100%' }}
      >
        <Tab label="Recibos" value="recibos" />
        <Tab label="Notas de crédito" value="creditos" />
        <Tab label="Movimientos" value="movimientos" />
      </Tabs>

      {tab === 'recibos' ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {recibos.map((recibo) => (
            <Card key={recibo.id}>
              <CardContent
                sx={{
                  p: 2.5,
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  alignItems: { md: 'center' },
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>{recibo.titulo}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.6 }}>
                    {recibo.apartamento}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2.5, color: 'text.secondary' }}>
                  <Box>
                    <Typography variant="caption" display="block">Emisión</Typography>
                    <Typography variant="body2" color="text.primary" fontWeight={600}>{recibo.fechaEmision}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" display="block">Pago</Typography>
                    <Typography variant="body2" color="text.primary" fontWeight={600}>{recibo.fechaPago || '—'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" display="block">Monto</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#064E78' }}>{formatDolar(recibo.monto)}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, alignSelf: { xs: 'flex-end', md: 'center' } }}>
                  <ReciboEstado estatus={recibo.estatus} />
                  <Button component={Link} href={`/dashboard/recibos/${recibo.id}`} size="small" variant="outlined">
                    Ver
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>{VACIOS[tab].titulo}</Typography>
            <Typography variant="body2" color="text.secondary">{VACIOS[tab].texto}</Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
