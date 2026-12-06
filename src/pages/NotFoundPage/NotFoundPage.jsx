

import { Box, Typography, Button } from '@mui/material';
import { useNavigate }             from 'react-router-dom';
import SearchOffIcon               from '@mui/icons-material/SearchOff';

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight:      '100vh',
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        gap: 3,
        px: 2,
        textAlign: 'center',
        background: 'linear-gradient(135deg, #EFF6FF 0%, #F0FDF4 100%)',
      }}
    >
      <SearchOffIcon sx={{ fontSize: 80, color: 'primary.main', opacity: 0.6 }} />

      <Typography variant="h1" fontWeight={900} color="primary.main">
        404
      </Typography>

      <Typography variant="h5" color="text.secondary">
        Oops — this page doesn't exist.
      </Typography>

      <Button
        variant="contained"
        size="large"
        onClick={() => navigate('/')}
      >
        Go back home
      </Button>
    </Box>
  );
}

export default NotFoundPage;
