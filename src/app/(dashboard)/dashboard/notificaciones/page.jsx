'use client';

import { Box, Card, CardContent, Typography } from '@mui/material';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import { useRecibos } from '@/context/RecibosContext';

export default function NotificacionesPage() {
  const { noticias, marcarLeida } = useRecibos();

  return (
    <Box>
      <PageHeroBanner
        title="Notificaciones"
        subtitle="Avisos de tu cuenta y del condominio"
      />

      {noticias.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>No hay noticias</Typography>
            <Typography variant="body2" color="text.secondary">
              Cuando haya un aviso nuevo, lo verás aquí.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {noticias.map((noticia) => (
            <Card
              key={noticia.id}
              component="button"
              type="button"
              onClick={() => marcarLeida(noticia.id)}
              sx={{
                width: '100%',
                textAlign: 'left',
                cursor: 'pointer',
                border: noticia.leida ? '1px solid #E2E8F0' : '1px solid rgba(10, 117, 173, 0.35)',
                bgcolor: noticia.leida ? '#FFFFFF' : '#F3F9FD',
              }}
            >
              <CardContent sx={{ p: 2.5, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    mt: 0.7,
                    flexShrink: 0,
                    bgcolor: noticia.leida ? '#CBD5E1' : 'primary.main',
                  }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                    <Typography variant="h4" sx={{ fontSize: '1.02rem' }}>{noticia.titulo}</Typography>
                    <Typography variant="caption" color="text.secondary">{noticia.fecha}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.7 }}>
                    {noticia.mensaje}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}
