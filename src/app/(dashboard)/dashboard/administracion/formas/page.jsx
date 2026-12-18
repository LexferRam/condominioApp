'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import { useCuentas } from '@/context/CuentasContext';
import { CONDOMINIO_AVISO } from '@/lib/recibosDemo';

export default function FormasPage() {
  const { cuentas } = useCuentas();
  const [apartamentoId, setApartamentoId] = useState('');
  const [vistaPrevia, setVistaPrevia] = useState(false);
  const cuenta = cuentas.find((item) => item.id === apartamentoId);
  const solvente = cuenta ? cuenta.saldo <= 0 && cuenta.porConciliar === 0 : false;

  return (
    <Box>
      <PageHeroBanner title="Formas" subtitle="Genera una constancia con los datos de ejemplo" />

      <Card>
        <CardContent sx={{ p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField select label="Forma" value="solvencia" fullWidth>
            <MenuItem value="solvencia">Constancia de solvencia</MenuItem>
          </TextField>
          <TextField
            select
            label="Apartamento"
            value={apartamentoId}
            onChange={(event) => setApartamentoId(event.target.value)}
            fullWidth
          >
            {cuentas.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.apartamento} · {item.propietario}
              </MenuItem>
            ))}
          </TextField>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <Button variant="contained" disabled={!cuenta} onClick={() => setVistaPrevia(true)}>
              Generar
            </Button>
            <Button color="inherit" onClick={() => { setApartamentoId(''); setVistaPrevia(false); }}>
              Cancelar
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Dialog open={vistaPrevia && Boolean(cuenta)} onClose={() => setVistaPrevia(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Constancia de solvencia</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">{CONDOMINIO_AVISO.nombre}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{CONDOMINIO_AVISO.rif}</Typography>
          <Typography variant="body1" sx={{ mb: 1.5 }}>
            Se hace constar que {cuenta?.propietario}, {cuenta?.apartamento}, {solvente
              ? 'se encuentra solvente con el condominio a la fecha de esta constancia.'
              : 'registra avisos pendientes, por lo que esta constancia no lo declara solvente.'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Documento de ejemplo. No tiene validez hasta que la administración lo emita.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="contained" onClick={() => setVistaPrevia(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
