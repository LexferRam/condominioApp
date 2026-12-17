'use client';

import { useState, useEffect, useCallback } from 'react';
import { Box, Grid2 as Grid, Typography, Button, Skeleton, Snackbar, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import dayjs from 'dayjs';
import PageHeroBanner from '@/components/layout/PageHeroBanner';
import CalendarioReservas from '@/components/reservaciones/CalendarioReservas';
import EspacioCard from '@/components/reservaciones/EspacioCard';
import NuevaReservaModal from '@/components/reservaciones/NuevaReservaModal';

export default function ReservarPage() {
  const [currentMonth, setCurrentMonth] = useState(dayjs().format('YYYY-MM'));
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [espacios, setEspacios] = useState([]);
  const [bookedDates, setBookedDates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [espacioSeleccionado, setEspacioSeleccionado] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '' });

  const fetchEspacios = useCallback(async (fecha) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/espacios?fecha=${fecha}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) setEspacios(data.espacios || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMonthBookings = useCallback(async (mes) => {
    try {
      const res = await fetch(`/api/reservaciones?mes=${mes}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) {
        const fechas = Array.from(
          new Set(
            (data.reservaciones || [])
              .filter((r) => r.estatus !== 'CANCELADA')
              .map((r) => r.fecha_reserva)
          )
        );
        setBookedDates(fechas);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchEspacios(selectedDate);
  }, [selectedDate, fetchEspacios]);

  useEffect(() => {
    fetchMonthBookings(currentMonth);
  }, [currentMonth, fetchMonthBookings]);

  const handleOpenModal = (espacio = null) => {
    setEspacioSeleccionado(espacio);
    setModalOpen(true);
  };

  const handleReservaCreada = (reserva) => {
    setToast({
      open: true,
      message: `Reservación ${reserva.codigo_reserva} confirmada exitosamente.`,
    });
    fetchEspacios(selectedDate);
    fetchMonthBookings(currentMonth);
  };

  return (
    <Box>
      <PageHeroBanner
        title="Reservas"
        subtitle="Reserva de forma sencilla nuestras áreas comunes"
        imageUrl="/images/bannerReservas.jpeg"
      />

      <Grid container spacing={3.5} alignItems="flex-start">
        {/* Columna izquierda: Calendario */}
        <Grid size={{ xs: 12, md: 4.3 }}>
          <CalendarioReservas
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            bookedDates={bookedDates}
          />
        </Grid>

        {/* Columna derecha: Áreas comunes */}
        <Grid size={{ xs: 12, md: 7.7 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
              mb: 2.5,
            }}
          >
            <Box>
              <Typography variant="h2" sx={{ fontSize: '1.5rem' }}>
                Áreas comunes
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Disponibilidad para el {dayjs(selectedDate).format('DD/MM/YYYY')}
              </Typography>
            </Box>

            {/* <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenModal(null)}
            >
              Nueva reserva
            </Button> */}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {loading
              ? [1, 2, 3].map((n) => (
                  <Skeleton key={n} variant="rounded" height={108} sx={{ borderRadius: 4 }} />
                ))
              : espacios.map((esp) => (
                  <EspacioCard key={esp._id} espacio={esp} onSelect={handleOpenModal} />
                ))}
          </Box>
        </Grid>
      </Grid>

      <NuevaReservaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        espacios={espacios}
        initialEspacio={espacioSeleccionado}
        selectedDate={selectedDate}
        onSuccess={handleReservaCreada}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={4500}
        onClose={() => setToast({ open: false, message: '' })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" variant="filled" sx={{ borderRadius: 3 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
