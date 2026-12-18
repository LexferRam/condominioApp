'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import { useCuentas } from '@/context/CuentasContext';
import { formatDolar } from '@/lib/recibosDemo';

export default function CuentaDetallePage() {
  const { id } = useParams();
  const { cuentas, registrarPago } = useCuentas();
  const cuenta = cuentas.find((item) => item.id === id);
  const [seleccion, setSeleccion] = useState([]);
  const [confirmado, setConfirmado] = useState(false);
  const avisos = cuenta?.avisosDetalle || [];
  const elegidos = avisos.filter((aviso) => seleccion.includes(aviso.id));
  const total = elegidos.reduce((sum, aviso) => sum + aviso.monto, 0);
  const todos = avisos.length > 0 && elegidos.length === avisos.length;

  function marcar(avisoId) {
    setSeleccion((current) => (
      current.includes(avisoId) ? current.filter((item) => item !== avisoId) : [...current, avisoId]
    ));
  }

  function pagar() {
    if (!cuenta || elegidos.length === 0) return;
    registrarPago(cuenta.id, elegidos.map((aviso) => aviso.id));
    setSeleccion([]);
    setConfirmado('listo');
  }

  if (!cuenta) {
    return (
      <Box>
        <PageHeroBanner title="Cuenta" subtitle="Este apartamento no está en el informe" />
        <Button component={Link} href="/dashboard/administracion/informe">Volver al informe</Button>
      </Box>
    );
  }

  const aFavor = cuenta.saldo < 0;

  return (
    <Box>
      <PageHeroBanner
        title={cuenta.apartamento}
        subtitle={`${cuenta.propietario} · ${cuenta.avisos} ${cuenta.avisos === 1 ? 'aviso' : 'avisos'}`}
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Typography variant="h4">
          {cuenta.saldo === 0
            ? 'Al día'
            : aFavor
              ? `A favor ${formatDolar(Math.abs(cuenta.saldo))}`
              : formatDolar(cuenta.saldo)}
        </Typography>
        <Button component={Link} href="/dashboard/administracion/informe" sx={{ color: 'primary.main' }}>
          Volver al informe
        </Button>
      </Box>

      {avisos.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>
              {aFavor ? 'Esta cuenta tiene saldo a favor' : 'No quedan avisos pendientes'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {aFavor
                ? 'No hay nada por cobrar. El saldo queda a favor del propietario.'
                : 'La administración ya registró el pago de los avisos de este apartamento.'}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <>
          <Box
            component="label"
            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1, cursor: 'pointer', width: 'fit-content' }}
          >
            <Checkbox
              checked={todos}
              indeterminate={elegidos.length > 0 && !todos}
              onChange={() => setSeleccion(todos ? [] : avisos.map((aviso) => aviso.id))}
              inputProps={{ 'aria-label': 'Marcar todos los avisos' }}
            />
            <Typography variant="body2" fontWeight={600}>Todos</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {avisos.map((aviso) => (
              <Card key={aviso.id}>
                <CardContent sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Checkbox
                      checked={seleccion.includes(aviso.id)}
                      onChange={() => marcar(aviso.id)}
                      inputProps={{ 'aria-label': `Marcar ${aviso.titulo}` }}
                      sx={{ p: 0.5 }}
                    />
                    <Box>
                      <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>{aviso.titulo}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                        Emitido {aviso.fechaEmision}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {aviso.porConciliar ? (
                      <Chip label="Por conciliar" size="small" sx={{ bgcolor: '#E0F2FE', color: '#0369A1', fontWeight: 700 }} />
                    ) : null}
                    <Typography sx={{ fontWeight: 700, color: '#064E78' }}>{formatDolar(aviso.monto)}</Typography>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
          {elegidos.length > 0 ? (
            <Card sx={{ mt: 2 }}>
              <CardContent sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 3, flexWrap: 'wrap' }}>
                <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {`${elegidos.length} ${elegidos.length === 1 ? 'aviso' : 'avisos'}`}
                  </Typography>
                  <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, color: '#064E78' }}>
                    {formatDolar(total)}
                  </Typography>
                </Box>
                <Button variant="contained" onClick={() => setConfirmado('preguntar')}>
                  Registrar pago
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </>
      )}

      <Dialog open={confirmado === 'preguntar' || confirmado === 'listo'} onClose={() => setConfirmado(false)} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {confirmado === 'listo' ? 'Pago registrado' : 'Registrar pago'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {confirmado === 'listo'
              ? 'Los avisos elegidos salieron de la cuenta.'
              : `Registrar el pago de ${elegidos.length} ${elegidos.length === 1 ? 'aviso' : 'avisos'} (${formatDolar(total)}) de ${cuenta.apartamento}.`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {confirmado === 'listo' ? (
            <Button variant="contained" onClick={() => setConfirmado(false)}>Cerrar</Button>
          ) : (
            <>
              <Button color="inherit" onClick={() => setConfirmado(false)}>Cancelar</Button>
              <Button variant="contained" onClick={pagar}>Registrar pago</Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
