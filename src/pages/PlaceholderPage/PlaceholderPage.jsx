
import { Box, Typography, Button } from '@mui/material';
import { useNavigate }             from 'react-router-dom';
import ConstructionIcon            from '@mui/icons-material/Construction';

function PlaceholderPage({ title = 'Page' }) {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: '70vh',
        display:         'flex',
        flexDirection:   'column',
        alignItems:      'center',
        justifyContent:  'center',
        gap: 3,
        px: 2,
        textAlign: 'center',
      }}
    >
      <ConstructionIcon sx={{ fontSize: 64, color: 'primary.main', opacity: 0.7 }} />

      <Typography variant="h3" fontWeight={700}>
        {title}
      </Typography>

      <Typography variant="body1" color="text.secondary" maxWidth={480}>
        This page is under construction. Check back soon!
      </Typography>

      <Button
        variant="contained"
        size="large"
        onClick={() => navigate('/')}
      >
        Back to Home
      </Button>
    </Box>
  );
}

export default PlaceholderPage;
