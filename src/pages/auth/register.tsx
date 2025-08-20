import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Register: React.FC = () => {
  return (
    <Box sx={{ textAlign: 'center' }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
        Registration
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        User registration page - Coming soon
      </Typography>
      
      <Button
        component={RouterLink}
        to="/auth/login"
        variant="contained"
        size="large"
      >
        Back to Login
      </Button>
    </Box>
  );
};

export default Register;
