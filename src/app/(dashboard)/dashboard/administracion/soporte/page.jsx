'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, Box, Button, Card, CardContent, Snackbar, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';

export default function SoportePage() {
  const [aviso, setAviso] = useState('');

  return (
    <Box>
      <PageHeroBanner title="Soporte administrativo" subtitle="Consultas de la administración del edificio" />

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            Para cualquier consulta administrativa del edificio, usa uno de estos canales cuando estén conectados.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            No uses esta vía para reportar pagos. Los pagos se avisan en{' '}
            <Link href="/dashboard/recibos">Recibos</Link>.
          </Typography>
        </CardContent>
      </Card>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#1E7E34', mb: 1 }}>
              <WhatsAppIcon />
              <Typography variant="h4">Vía WhatsApp</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Envía un mensaje con la consulta e identifica el apartamento.
            </Typography>
            <Button variant="contained" color="success" sx={{ color: '#FFFFFF' }} onClick={() => setAviso('El canal de WhatsApp todavía no está conectado.')}>
              Iniciar chat
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main', mb: 1 }}>
              <EmailOutlinedIcon />
              <Typography variant="h4">Vía correo</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Envía un correo con la consulta e identifica el apartamento.
            </Typography>
            <Button variant="contained" onClick={() => setAviso('El correo de soporte todavía no está conectado.')}>
              Enviar correo
            </Button>
          </CardContent>
        </Card>
      </Box>

      <Snackbar open={Boolean(aviso)} autoHideDuration={3500} onClose={() => setAviso('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="info" variant="filled" sx={{ borderRadius: 3 }}>{aviso}</Alert>
      </Snackbar>
    </Box>
  );
}
