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
  IconButton,
  MenuItem,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import { CUENTAS_EDIFICIO } from '@/lib/adminDemo';

const vacio = {
  apartamentoId: '',
  visitante: '',
  identificacion: '',
  acompanantes: [],
  vehiculo: '',
  fecha: '',
};

function acompanantesCompletos(personas) {
  return personas.every((persona) => persona.nombre.trim() && persona.identificacion.trim());
}

export default function PaseDigitalPage() {
  const [tab, setTab] = useState('visitas');
  const [visitas, setVisitas] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const [form, setForm] = useState(vacio);

  const puedeGuardar = Boolean(
    form.apartamentoId
    && form.visitante.trim()
    && form.identificacion.trim()
    && form.fecha
    && acompanantesCompletos(form.acompanantes),
  );

  function actualizarAcompanante(index, field, value) {
    setForm((current) => ({
      ...current,
      acompanantes: current.acompanantes.map((persona, personaIndex) => (
        personaIndex === index ? { ...persona, [field]: value } : persona
      )),
    }));
  }

  function guardar() {
    const cuenta = CUENTAS_EDIFICIO.find((item) => item.id === form.apartamentoId);
    if (!cuenta || !puedeGuardar) return;
    setVisitas((current) => [
      {
        id: `${Date.now()}`,
        fecha: form.fecha.split('-').reverse().join('/'),
        apartamento: cuenta.apartamento,
        propietario: cuenta.propietario,
        visitante: form.visitante.trim(),
        identificacion: form.identificacion.trim(),
        acompanantes: form.acompanantes.map((persona) => ({
          nombre: persona.nombre.trim(),
          identificacion: persona.identificacion.trim(),
        })),
        vehiculo: form.vehiculo.trim() || '—',
      },
      ...current,
    ]);
    setForm(vacio);
    setAbierto(false);
    setTab('visitas');
  }

  return (
    <Box>
      <PageHeroBanner title="Solicitar pase digital" subtitle="Visitas y paquetes por recibir" />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          sx={{ bgcolor: '#FFFFFF', borderRadius: 3, px: 1, border: '1px solid #E2E8F0' }}
        >
          <Tab label="Visitas" value="visitas" />
          <Tab label="Paquetes" value="paquetes" />
        </Tabs>
        <Button variant="contained" onClick={() => setAbierto(true)}>Notificar visita</Button>
      </Box>

      {tab === 'visitas' ? (
        visitas.length === 0 ? (
          <Card>
            <CardContent sx={{ py: 6, textAlign: 'center' }}>
              <Typography variant="h4" sx={{ mb: 1 }}>0 visitas por recibir</Typography>
              <Typography variant="body2" color="text.secondary">
                Cuando notifiques una visita, aparecerá en esta lista.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {visitas.map((visita) => (
              <Card key={visita.id}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>{visita.visitante}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.7 }}>
                    {visita.fecha} · {visita.apartamento} · {visita.propietario}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.6 }}>
                    Identificación: {visita.identificacion}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.4 }}>
                    {visita.acompanantes.length === 0
                      ? 'Sin acompañantes'
                      : `Acompañantes: ${visita.acompanantes.map((persona) => `${persona.nombre} (${persona.identificacion})`).join(', ')}`}
                    {' · '}Vehículo: {visita.vehiculo} · Por recibir
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )
      ) : (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ mb: 1 }}>0 paquetes por recibir</Typography>
            <Typography variant="body2" color="text.secondary">No hay paquetes registrados.</Typography>
          </CardContent>
        </Card>
      )}

      <Dialog open={abierto} onClose={() => setAbierto(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Notificar visita</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          <TextField select label="Apartamento" value={form.apartamentoId} onChange={(event) => setForm((current) => ({ ...current, apartamentoId: event.target.value }))} fullWidth>
            {CUENTAS_EDIFICIO.map((cuenta) => (
              <MenuItem key={cuenta.id} value={cuenta.id}>{cuenta.apartamento} · {cuenta.propietario}</MenuItem>
            ))}
          </TextField>
          <TextField label="Visitante" value={form.visitante} onChange={(event) => setForm((current) => ({ ...current, visitante: event.target.value }))} fullWidth />
          <TextField label="Identificación" value={form.identificacion} onChange={(event) => setForm((current) => ({ ...current, identificacion: event.target.value }))} placeholder="Cédula o pasaporte" fullWidth />
          <TextField label="Fecha" type="date" value={form.fecha} onChange={(event) => setForm((current) => ({ ...current, fecha: event.target.value }))} InputLabelProps={{ shrink: true }} fullWidth />
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>Acompañantes</Typography>
              <Button
                size="small"
                onClick={() => setForm((current) => ({
                  ...current,
                  acompanantes: [...current.acompanantes, { nombre: '', identificacion: '' }],
                }))}
              >
                Agregar
              </Button>
            </Box>
            {form.acompanantes.length === 0 ? (
              <Typography variant="caption" color="text.secondary">Sin acompañantes. Agrega a cada persona con su identificación.</Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1.5 }}>
                {form.acompanantes.map((persona, index) => (
                  <Box key={index} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr auto' }, gap: 1, alignItems: 'center' }}>
                    <TextField label="Nombre" value={persona.nombre} onChange={(event) => actualizarAcompanante(index, 'nombre', event.target.value)} fullWidth />
                    <TextField label="Identificación" value={persona.identificacion} onChange={(event) => actualizarAcompanante(index, 'identificacion', event.target.value)} placeholder="Cédula o pasaporte" fullWidth />
                    <IconButton aria-label="Quitar acompañante" onClick={() => setForm((current) => ({ ...current, acompanantes: current.acompanantes.filter((_, personaIndex) => personaIndex !== index) }))}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
          <TextField label="Nº de vehículo" value={form.vehiculo} onChange={(event) => setForm((current) => ({ ...current, vehiculo: event.target.value }))} fullWidth />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setAbierto(false)}>Cancelar</Button>
          <Button variant="contained" disabled={!puedeGuardar} onClick={guardar}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
