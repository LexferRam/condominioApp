'use client';

import { Box, Typography } from '@mui/material';

export default function PageHeroBanner({
  title,
  subtitle,
  imageUrl = '/images/bannerReservas.jpeg',
  fullImage = false,
}) {
  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: '22px',
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
        border: '1px solid rgba(226, 232, 240, 0.9)',
        boxShadow: '0 6px 24px rgba(15, 41, 66, 0.04)',
        minHeight: fullImage ? { xs: 170, md: 230 } : { xs: 135, md: 170 },
        mb: 3.5,
        display: 'flex',
        alignItems: 'center',
        backgroundImage: fullImage
          ? `linear-gradient(90deg, #FFFFFF 0%, rgba(255,255,255,0.94) 38%, rgba(255,255,255,0.22) 60%, rgba(255,255,255,0) 78%), url(${imageUrl})`
          : `linear-gradient(95deg, #FFFFFF 0%, rgba(255,255,255,0.97) 46%, rgba(224,242,254,0.28) 100%), url(${imageUrl})`,
        backgroundSize: fullImage ? 'contain' : 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right center',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -60,
          left: -60,
          width: 180,
          height: 180,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(186,230,253,0.28) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 3, md: 4.5 }, py: 3, maxWidth: 600 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: '1.7rem', md: '2.3rem' }, mb: 0.7 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body1" sx={{ color: 'text.secondary', fontSize: '0.98rem' }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
