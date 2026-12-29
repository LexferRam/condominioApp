'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Button, Card, CardActionArea, CardContent, Checkbox, Typography } from '@mui/material';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import ReciboEstado from '@/components/recibos/ReciboEstado';
import { useRecibos } from '@/context/RecibosContext';
import { formatDolar } from '@/lib/recibosDemo';

const RESUMEN = [
  {
    estatus: 'PENDIENTE',
    label: 'Recibos pendientes',
    icon: ReceiptLongOutlinedIcon,
    color: '#9A6700',
    activeBorder: '#D97706',
    activeBg: 'linear-gradient(135deg, #FFFBF5 0%, #FEF3C7 100%)',
    emptyTitle: 'No tienes recibos pendientes',
    emptySubtitle: 'Todos tus recibos pendientes ya fueron notificados o pagados.',
  },
  {
    estatus: 'PAGO_AVISADO',
    label: 'Recibos notificados',
    icon: NotificationsActiveOutlinedIcon,
    color: '#0369A1',
    activeBorder: '#0284C7',
    activeBg: 'linear-gradient(135deg, #F5FAFF 0%, #E0F2FE 100%)',
    emptyTitle: 'No tienes recibos notificados',
    emptySubtitle: 'Cuando reportes un pago pendiente de conciliación aparecerá aquí.',
  },
  {
    estatus: 'PAGADO',
    label: 'Recibos pagados',
    icon: CheckCircleOutlineOutlinedIcon,
    color: '#1E7E34',
    activeBorder: '#16A34A',
    activeBg: 'linear-gradient(135deg, #F4FBF6 0%, #DCFCE7 100%)',
    emptyTitle: 'No tienes recibos pagados',
    emptySubtitle: 'Los pagos conciliados por la administración aparecerán aquí.',
  },
];

export default function EstadoCuentaPage() {
  const { recibos, pendientes, noLeidas, abrirAvisoPago } = useRecibos();
  const [estatusActivo, setEstatusActivo] = useState('PENDIENTE');
  const noticiaLabel = noLeidas === 1 ? '1 noticia' : `${noLeidas} noticias`;
  const porPagar = pendientes.filter((recibo) => recibo.estatus === 'PENDIENTE');
  const recibosMostrados = recibos.filter((recibo) => recibo.estatus === estatusActivo);
  const tarjetaActiva = RESUMEN.find((item) => item.estatus === estatusActivo) || RESUMEN[0];
  const [seleccion, setSeleccion] = useState([]);
  const elegidos = porPagar.filter((recibo) => seleccion.includes(recibo.id));
  const totalElegido = elegidos.reduce((sum, recibo) => sum + recibo.monto, 0);
  const todosMarcados = porPagar.length > 0 && elegidos.length === porPagar.length;

  useEffect(() => {
    const vigentes = new Set(
      pendientes.filter((recibo) => recibo.estatus === 'PENDIENTE').map((recibo) => recibo.id),
    );
    setSeleccion((current) => current.filter((id) => vigentes.has(id)));
  }, [pendientes]);

  function marcar(id) {
    setSeleccion((current) => (
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    ));
  }

  return (
    <Box>
      <PageHeroBanner
        title="Estado de cuenta"
        subtitle="Revisa lo pendiente y avisa cuando ya realizaste un pago"
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        {RESUMEN.map((item) => {
          const Icon = item.icon;
          const filtrados = recibos.filter((recibo) => recibo.estatus === item.estatus);
          const cantidad = filtrados.length;
          const totalMonto = filtrados.reduce((sum, recibo) => sum + Number(recibo.monto || 0), 0);
          const selected = estatusActivo === item.estatus;
          return (
            <Card
              key={item.estatus}
              sx={{
                border: '2px solid',
                borderColor: selected ? item.activeBorder : '#E2E8F0',
                background: selected ? item.activeBg : '#FFFFFF',
                boxShadow: selected
                  ? '0 10px 24px rgba(6, 78, 120, 0.12)'
                  : '0 2px 10px rgba(15, 41, 66, 0.04)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: item.activeBorder,
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <CardActionArea
                onClick={() => setEstatusActivo(item.estatus)}
                sx={{ height: '100%', p: 2.25, display: 'block', textAlign: 'left' }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.2, color: item.color }}>
                  <Icon sx={{ fontSize: 20 }} />
                  <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.04em', color: '#64748B' }}>
                    {item.label.toUpperCase()}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography sx={{ fontSize: '1.65rem', fontWeight: 700, color: '#064E78', lineHeight: 1.1 }}>
                      {cantidad}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {cantidad === 1 ? 'recibo' : 'recibos'}
                    </Typography>
                  </Box>
                  {(item.estatus === 'PENDIENTE' || item.estatus === 'PAGO_AVISADO') && (
                    <Typography sx={{ fontSize: '1.15rem', fontWeight: 700, color: item.color }}>
                      {formatDolar(totalMonto)}
                    </Typography>
                  )}
                </Box>
              </CardActionArea>
            </Card>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Typography variant="h4">
          {`${tarjetaActiva.label} (${recibosMostrados.length})`}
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

      {estatusActivo === 'PENDIENTE' && porPagar.length > 0 ? (
        <Box
          component="label"
          sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1, cursor: 'pointer', color: '#0F2942', width: 'fit-content' }}
        >
          <Checkbox
            checked={todosMarcados}
            indeterminate={elegidos.length > 0 && !todosMarcados}
            onChange={() => setSeleccion(todosMarcados ? [] : porPagar.map((recibo) => recibo.id))}
            inputProps={{ 'aria-label': 'Marcar todos los recibos pendientes' }}
          />
          <Typography variant="body2" fontWeight={600}>Todos</Typography>
        </Box>
      ) : null}

      {recibosMostrados.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>{tarjetaActiva.emptyTitle}</Typography>
            <Typography variant="body2" color="text.secondary">
              {tarjetaActiva.emptySubtitle}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {recibosMostrados.map((recibo) => (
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {recibo.estatus === 'PENDIENTE' ? (
                    <Checkbox
                      checked={seleccion.includes(recibo.id)}
                      onChange={() => marcar(recibo.id)}
                      inputProps={{ 'aria-label': `Marcar ${recibo.titulo}` }}
                      sx={{ p: 0.5 }}
                    />
                  ) : null}
                  <Box>
                    <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>{recibo.titulo}</Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.6 }}>
                      {recibo.apartamento} · Emitido {recibo.fechaEmision}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', alignSelf: { xs: 'flex-end', sm: 'center' } }}>
                  <Typography sx={{ fontWeight: 700, color: '#064E78' }}>{formatDolar(recibo.monto)}</Typography>
                  <ReciboEstado estatus={recibo.estatus} />
                  <Button component={Link} href={`/dashboard/recibos/${recibo.id}`} size="small" variant="outlined">
                    Ver
                  </Button>
                  {recibo.estatus === 'PENDIENTE' ? (
                    <Button size="small" variant="contained" onClick={() => abrirAvisoPago(recibo.id)}>
                      Notificar pago
                    </Button>
                  ) : null}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {estatusActivo === 'PENDIENTE' && elegidos.length > 0 ? (
        <Card sx={{ mt: 2 }}>
          <CardContent
            sx={{
              p: 2.5,
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { sm: 'center' },
              justifyContent: 'flex-end',
              gap: 3,
            }}
          >
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography variant="caption" color="text.secondary" display="block">
                {`${elegidos.length} ${elegidos.length === 1 ? 'recibo' : 'recibos'}`}
              </Typography>
              <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, color: '#064E78' }}>
                {formatDolar(totalElegido)}
              </Typography>
            </Box>
            <Button variant="contained" onClick={() => abrirAvisoPago(elegidos.map((recibo) => recibo.id))}>
              Notificar pago
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button component={Link} href="/dashboard/recibos/historial" variant="text">
          Ver historial de recibos
        </Button>
      </Box>
    </Box>
  );
}
