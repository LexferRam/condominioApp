'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Chip,
  CircularProgress,
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import WavesIcon from '@mui/icons-material/Waves';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }
      await refreshUser();
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  };

  const DEMO_USERS = [
    {
      label: 'Administrador',
      email: 'admin@condominio.com',
      password: 'Admin123*',
    },
    {
      label: 'Administrador de Condominio',
      email: 'admin.condominio@condominio.com',
      password: 'AdminCondo123*',
    },
    {
      label: 'Propietario',
      email: 'propietario@condominio.com',
      password: 'Propietario123*',
    },
    {
      label: 'Vigilancia',
      email: 'vigilancia@condominio.com',
      password: 'Vigilancia123*',
    },
  ];

  const fillDemoUser = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        bgcolor: 'background.default',
      }}
    >
      <Box
        sx={{
          flex: { md: '0 0 46%' },
          backgroundImage:
            "linear-gradient(155deg, rgba(7, 87, 133, 0.72) 0%, rgba(5, 62, 97, 0.76) 60%, rgba(3, 43, 68, 0.86) 100%), url('/images/mediterranee.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          color: '#FFFFFF',
          p: { xs: 4, md: 6 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <WavesIcon sx={{ fontSize: 34, color: '#7DD3FC' }} />
          <Box>
            <Typography variant="h5" fontWeight={700} lineHeight={1.1} color="#FFFFFF">
              mediterranée
            </Typography>
            <Typography variant="caption" sx={{ color: '#BAE6FD', fontStyle: 'italic', letterSpacing: '0.1em' }}>
              aguasal
            </Typography>
          </Box>
        </Box>

        <Box sx={{ my: { xs: 4, md: 0 }, maxWidth: 420 }}>
          <Typography variant="overline" sx={{ color: '#7DD3FC', letterSpacing: '0.15em', fontWeight: 700 }}>
            CONDOMINIO RESIDENCIAL
          </Typography>
          <Typography variant="h2" sx={{ color: '#FFFFFF', mt: 1, mb: 2, fontSize: { xs: '1.8rem', md: '2.35rem' } }}>
            Gestión inteligente Mediterranée Aguasal
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
            Reporta tus pagos y revisa tu estado de cuenta, reserva áreas comunes y gestiona pases de entrada desde una sola app en segundos.
          </Typography>
        </Box>

        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
          © 2026 Condominio Residencial Mediterranée Aguasal
        </Typography>
      </Box>


      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <Card sx={{ width: '100%', maxWidth: 430, p: { xs: 1, sm: 2 } }}>
          <CardContent>
            <Typography variant="h2" sx={{ fontSize: '1.65rem', mb: 0.5 }}>
              Bienvenido
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Ingresa tus credenciales para acceder al portal residencial.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.2 }}>
              <TextField
                label="Correo electrónico"
                type="email"
                required
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@condominio.com"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Contraseña"
                type={showPass ? 'text' : 'password'}
                required
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPass((p) => !p)} edge="end">
                        {showPass ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                sx={{ mt: 0.5, py: 1.3 }}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Iniciar sesión'}
              </Button>
            </Box>

            <Box
              sx={{
                mt: 3,
                p: 2,
                borderRadius: 2.5,
                bgcolor: '#F1F6FA',
                border: '1px dashed #BAE6FD',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.25,
              }}
            >
              <Typography variant="caption" fontWeight={700} color="primary.dark" display="block">
                Usuarios Seed (Autocompletar):
              </Typography>
              {DEMO_USERS.map((demo) => (
                <Box
                  key={demo.email}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    flexWrap: 'wrap',
                    pt: 0.75,
                    borderTop: '1px solid rgba(186, 230, 253, 0.7)',
                  }}
                >
                  <Box>
                    <Typography variant="caption" fontWeight={700} color="text.primary" display="block">
                      {demo.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {demo.email} / {demo.password}
                    </Typography>
                  </Box>
                  <Chip
                    label="Autocompletar"
                    size="small"
                    color="primary"
                    variant="outlined"
                    onClick={() => fillDemoUser(demo.email, demo.password)}
                    sx={{ cursor: 'pointer' }}
                  />
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
