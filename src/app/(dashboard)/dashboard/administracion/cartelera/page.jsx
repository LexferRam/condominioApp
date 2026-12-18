'use client';

import { useState } from 'react';
import { Box, Card, CardContent, Chip, Typography } from '@mui/material';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import { ESTADOS_CARTELERA, SECCIONES_CARTELERA } from '@/lib/carteleraDemo';

const ICONOS = {
  todos: GridViewOutlinedIcon,
  comunicados: CampaignOutlinedIcon,
  eventos: EventOutlinedIcon,
  jornadas: GroupsOutlinedIcon,
};

export default function CarteleraDigitalPage() {
  const [filtro, setFiltro] = useState('todos');
  const secciones = filtro === 'todos'
    ? SECCIONES_CARTELERA
    : SECCIONES_CARTELERA.filter((seccion) => seccion.id === filtro);
  const total = SECCIONES_CARTELERA.reduce((sum, seccion) => sum + seccion.items.length, 0);
  const filtros = [
    { id: 'todos', label: 'Todos', total, color: '#064E78', fondo: '#E0F2FE' },
    ...SECCIONES_CARTELERA.map((seccion) => ({
      id: seccion.id,
      label: seccion.label,
      total: seccion.items.length,
      color: seccion.color,
      fondo: seccion.fondo,
    })),
  ];

  return (
    <Box>
      <PageHeroBanner
        title="Cartelera Digital"
        subtitle="Comunicados, eventos y jornadas del condominio"
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
          gap: 1.5,
          mb: 3,
        }}
      >
        {filtros.map((item) => {
          const Icon = ICONOS[item.id];
          const activo = filtro === item.id;
          return (
            <Card
              key={item.id}
              component="button"
              type="button"
              onClick={() => setFiltro(item.id)}
              aria-pressed={activo}
              sx={{
                width: '100%',
                font: 'inherit',
                color: 'inherit',
                textAlign: 'left',
                cursor: 'pointer',
                whiteSpace: 'normal',
                borderColor: activo ? item.color : 'rgba(226, 232, 240, 0.9)',
                bgcolor: activo ? item.fondo : '#FFFFFF',
                boxShadow: activo ? 'none' : undefined,
              }}
            >
              <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 }, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, width: '100%' }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 2,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: activo ? '#FFFFFF' : item.fondo,
                      color: item.color,
                      flexShrink: 0,
                    }}
                  >
                    <Icon sx={{ fontSize: 20 }} />
                  </Box>
                  <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: '#064E78', lineHeight: 1 }}>
                    {item.total}
                  </Typography>
                </Box>
                <Typography sx={{ color: '#64748B', fontWeight: 700, fontSize: '0.8rem', lineHeight: 1.2 }}>
                  {item.label}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {secciones.map((seccion) => (
        <Box key={seccion.id} sx={{ mb: 3.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: seccion.color }} />
            <Typography variant="h4">{seccion.label}</Typography>
            <Typography variant="body2" color="text.secondary">{seccion.items.length}</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {seccion.items.map((item) => {
              const estado = ESTADOS_CARTELERA[item.estado];
              return (
                <Card key={item.id} sx={{ borderLeft: `4px solid ${seccion.color}` }}>
                  <CardContent
                    sx={{
                      p: 2.25,
                      display: 'flex',
                      flexDirection: { xs: 'column', sm: 'row' },
                      alignItems: { sm: 'center' },
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{
                        width: 58,
                        height: 58,
                        borderRadius: 2.5,
                        bgcolor: seccion.fondo,
                        color: seccion.color,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, lineHeight: 1 }}>{item.dia}</Typography>
                      <Typography sx={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.08em', mt: 0.3 }}>
                        {item.mes}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>{item.titulo}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.4 }}>
                        {item.fecha} · {item.detalle}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8 }}>
                        {item.texto}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignSelf: { xs: 'flex-start', sm: 'center' } }}>
                      <Chip
                        label={seccion.label.slice(0, -1)}
                        size="small"
                        sx={{ bgcolor: seccion.fondo, color: seccion.color, fontWeight: 700 }}
                      />
                      <Chip
                        label={item.estado}
                        size="small"
                        sx={{ bgcolor: estado.fondo, color: estado.color, fontWeight: 700 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
