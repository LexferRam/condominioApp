'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Card, CardContent, Chip, Skeleton, Typography } from '@mui/material';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';

const MESES_CORTOS = [
  'ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN',
  'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC',
];

const TIPO_CONFIG = {
  COMUNICADOS: {
    label: 'Comunicados',
    singular: 'Comunicado',
    color: '#0284C7',
    fondo: '#E0F2FE',
    icon: CampaignOutlinedIcon,
    orden: 1,
  },
  EVENTOS: {
    label: 'Eventos',
    singular: 'Evento',
    color: '#0D9488',
    fondo: '#CCFBF1',
    icon: EventOutlinedIcon,
    orden: 2,
  },
  JORNADAS: {
    label: 'Jornadas',
    singular: 'Jornada',
    color: '#064E78',
    fondo: '#E7F3FA',
    icon: GroupsOutlinedIcon,
    orden: 3,
  },
};

const ESTADOS_STYLES = {
  IMPORTANTE: { fondo: '#FDECEA', color: '#C62828' },
  VIGENTE: { fondo: '#E6F4EA', color: '#1E7E34' },
  CONFIRMADO: { fondo: '#E0F2FE', color: '#0369A1' },
  'POR CONFIRMAR': { fondo: '#F5EBE0', color: '#9A6700' },
  PROXIMO: { fondo: '#EDE9FE', color: '#5B21B6' },
  PROGRAMADA: { fondo: '#F1F5F9', color: '#334155' },
};

function getDateParts(value) {
  if (!value) return { dia: '--', mes: '---', fechaTexto: 'Sin fecha' };
  const iso = new Date(value).toISOString().slice(0, 10);
  const [yyyy, mm, dd] = iso.split('-');
  const mesIdx = Number(mm) - 1;
  return {
    dia: dd,
    mes: MESES_CORTOS[mesIdx] || '---',
    fechaTexto: `${dd}/${mm}/${yyyy}`,
  };
}

export default function CarteleraDigitalPage() {
  const [anuncios, setAnuncios] = useState([]);
  const [tiposAnuncio, setTiposAnuncio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');

  const fetchCartelera = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/anuncios?vigentes=true', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) {
        setAnuncios(data.anuncios || []);
        setTiposAnuncio(data.tiposAnuncio || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCartelera();
  }, [fetchCartelera]);

  const seccionesTodas = useMemo(() => {
    const porTipo = new Map();

    for (const tipo of tiposAnuncio) {
      const key = tipo.nombre;
      const cfg = TIPO_CONFIG[key] || {
        label: key,
        singular: key,
        color: '#064E78',
        fondo: '#E7F3FA',
        icon: CampaignOutlinedIcon,
        orden: 99,
      };
      porTipo.set(tipo._id, {
        id: tipo._id,
        codigo: key,
        ...cfg,
        items: [],
      });
    }

    for (const anuncio of anuncios) {
      const tipoId = anuncio.id_tipo?._id;
      if (tipoId && porTipo.has(tipoId)) {
        porTipo.get(tipoId).items.push(anuncio);
      }
    }

    return Array.from(porTipo.values()).sort((a, b) => a.orden - b.orden);
  }, [tiposAnuncio, anuncios]);

  const seccionesVisibles = useMemo(() => {
    const base =
      filtro === 'todos'
        ? seccionesTodas
        : seccionesTodas.filter((seccion) => seccion.id === filtro);
    return base.filter((seccion) => seccion.items.length > 0);
  }, [seccionesTodas, filtro]);

  const filtros = useMemo(
    () => [
      {
        id: 'todos',
        label: 'Todos',
        total: anuncios.length,
        color: '#064E78',
        fondo: '#E0F2FE',
        icon: GridViewOutlinedIcon,
      },
      ...seccionesTodas.map((seccion) => ({
        id: seccion.id,
        label: seccion.label,
        total: seccion.items.length,
        color: seccion.color,
        fondo: seccion.fondo,
        icon: seccion.icon,
      })),
    ],
    [seccionesTodas, anuncios.length]
  );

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
          const Icon = item.icon;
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
              <CardContent
                sx={{
                  p: 1.75,
                  '&:last-child': { pb: 1.75 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 1,
                }}
              >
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
                  <Typography
                    sx={{ fontSize: '1.25rem', fontWeight: 700, color: '#064E78', lineHeight: 1 }}
                  >
                    {item.total}
                  </Typography>
                </Box>
                <Typography
                  sx={{ color: '#64748B', fontWeight: 700, fontSize: '0.8rem', lineHeight: 1.2 }}
                >
                  {item.label}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} variant="rounded" height={105} sx={{ borderRadius: 4 }} />
          ))}
        </Box>
      ) : seccionesVisibles.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>
              No hay anuncios publicados en esta categoría
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Cuando la administración publique comunicados, eventos o jornadas vigentes aparecerán aquí.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        seccionesVisibles.map((seccion) => (
          <Box key={seccion.id} sx={{ mb: 3.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: seccion.color }} />
              <Typography variant="h4">{seccion.label}</Typography>
              <Typography variant="body2" color="text.secondary">
                {seccion.items.length}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {seccion.items.map((item) => {
                const { dia, mes, fechaTexto } = getDateParts(
                  item.fecha_evento || item.fecha_inicio_anuncio
                );
                const estadoNombre = item.estatus_evento?.nombre || 'VIGENTE';
                const estado = ESTADOS_STYLES[estadoNombre] || {
                  fondo: '#F1F5F9',
                  color: '#334155',
                };
                const subtituloPartes = [
                  fechaTexto,
                  item.horario_evento || null,
                  item.lugar_evento || null,
                ].filter(Boolean);

                return (
                  <Card key={item._id} sx={{ borderLeft: `4px solid ${seccion.color}` }}>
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
                        <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, lineHeight: 1 }}>
                          {dia}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            mt: 0.3,
                          }}
                        >
                          {mes}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
                          {item.nombre}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                          sx={{ mt: 0.4 }}
                        >
                          {subtituloPartes.join(' · ')}
                        </Typography>
                        {item.descripcion && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8 }}>
                            {item.descripcion}
                          </Typography>
                        )}
                      </Box>
                      <Box
                        sx={{
                          display: 'flex',
                          gap: 1,
                          flexWrap: 'wrap',
                          alignSelf: { xs: 'flex-start', sm: 'center' },
                        }}
                      >
                        <Chip
                          label={seccion.singular}
                          size="small"
                          sx={{ bgcolor: seccion.fondo, color: seccion.color, fontWeight: 700 }}
                        />
                        <Chip
                          label={estadoNombre}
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
        ))
      )}
    </Box>
  );
}
