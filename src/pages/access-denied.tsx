import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { Block, Home } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const AccessDenied: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          textAlign: 'center'
        }}
      >
        <Block sx={{ fontSize: 120, color: 'error.main', mb: 3 }} />
        
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          Access Denied
        </Typography>
        
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4, maxWidth: 600 }}>
          Sorry, you don't have permission to access this page. 
          Please contact your administrator if you believe this is an error.
        </Typography>
        
        <Button
          variant="contained"
          size="large"
          startIcon={<Home />}
          onClick={() => navigate('/dashboard')}
          sx={{ px: 4, py: 1.5 }}
        >
          Go to Dashboard
        </Button>
      </Box>
    </Container>
  );
};

export default AccessDenied;
