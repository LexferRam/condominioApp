'use client';

import { Box, Card, Typography, Chip, IconButton } from '@mui/material';
import PoolIcon from '@mui/icons-material/Pool';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import OutdoorGrillOutlinedIcon from '@mui/icons-material/OutdoorGrillOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

function getEspacioIcon(icono) {
  switch (icono) {
    case 'pool':
      return <PoolIcon sx={{ color: 'primary.main', fontSize: 28 }} />;
    case 'salon':
      return <GroupsOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />;
    case 'grill':
      return <OutdoorGrillOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />;
    default:
      return <EventAvailableOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />;
  }
}

function getEstadoConfig(estado) {
  switch (estado) {
    case 'RESERVADO':
      return { label: 'Reservado', bg: '#F5EBE0', color: '#9A6700', dot: '#B47B00' };
    case 'PARCIAL':
      return { label: 'Horarios disp.', bg: '#E0F2FE', color: '#0369A1', dot: '#0284C7' };
    case 'MANTENIMIENTO':
      return { label: 'Mantenimiento', bg: '#F1F5F9', color: '#475569', dot: '#64748B' };
    default:
      return { label: 'Disponible', bg: '#E6F4EA', color: '#1E7E34', dot: '#2E9E47' };
  }
}

export default function EspacioCard({ espacio, onSelect }) {
  const estado = getEstadoConfig(espacio.estado_disponibilidad);
  const elementosActivos = (espacio.elementos || []).filter((el) => el.estatus === 'ACTIVO');
  const elementosDisponibles = elementosActivos.filter(
    (el) => el.estado_disponibilidad !== 'RESERVADO'
  );

  return (
    <Card
      onClick={() => onSelect(espacio)}
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { sm: 'center' },
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 24px rgba(10, 117, 173, 0.12)',
          borderColor: 'primary.light',
        },
      }}
    >
      {/* Imagen del espacio */}
      <Box
        component="img"
        src={espacio.imagen_url || '/images/toldosPiscina.jpeg'}
        alt={espacio.nombre}
        sx={{
          width: { xs: '100%', sm: 165 },
          height: { xs: 135, sm: 108 },
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />

      {/* Información */}
      <Box
        sx={{
          flexGrow: 1,
          px: 2.5,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              bgcolor: '#F1F6FA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {getEspacioIcon(espacio.icono)}
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>
              {espacio.nombre}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {espacio.subtitulo}
            </Typography>
            <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
              {espacio.modalidad_reserva === 'DIA_COMPLETO'
                ? 'Reserva por día completo'
                : `Por horas (${espacio.hora_apertura} - ${espacio.hora_cierre})`}
              {elementosActivos.length > 0 &&
                ` • ${elementosDisponibles.length} de ${elementosActivos.length} elementos disp.`}
            </Typography>
          </Box>
        </Box>

        {/* Chip de estado + flecha */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
          <Chip
            size="small"
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: estado.dot }} />
                <span>{estado.label}</span>
              </Box>
            }
            sx={{
              bgcolor: estado.bg,
              color: estado.color,
              fontWeight: 700,
              px: 0.5,
            }}
          />
          <IconButton size="small" color="primary">
            <ArrowForwardIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    </Card>
  );
}
