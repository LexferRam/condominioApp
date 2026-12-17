'use client';

import { Box, Card, CardContent, Typography } from '@mui/material';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';

export default function EncuestasPage() {
  return (
    <Box>
      <PageHeroBanner title="Encuestas y votaciones" subtitle="Consultas activas del condominio" />
      <Card>
        <CardContent sx={{ py: 6, display: 'flex', gap: 2.5, alignItems: 'center' }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: 3,
              bgcolor: '#E7F3FA',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <SearchOffOutlinedIcon />
          </Box>
          <Box>
            <Typography variant="h4" sx={{ mb: 0.6 }}>No hay encuestas por aquí</Typography>
            <Typography variant="body2" color="text.secondary">
              No hay encuestas creadas o activas en este momento. Gracias por consultar.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
