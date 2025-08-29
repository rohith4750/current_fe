import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

interface CustomCardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  variant?: 'default' | 'header' | 'search-filter';
  [key: string]: any; // Allow additional props
}

const CustomCard: React.FC<CustomCardProps> = ({ 
  children, 
  title, 
  subtitle, 
  icon, 
  action, 
  variant = 'default',
  ...props 
}) => {
  const getCardStyles = () => {
    switch (variant) {
      case 'header':
        return {
          background: 'linear-gradient(135deg, #01042E 0%, #1a1f5c 100%)',
          color: 'white',
          padding: '24px',
          borderRadius: 0,
          marginBottom: '24px',
          boxShadow: '0 10px 25px rgba(1, 4, 46, 0.15)',
        };
      case 'search-filter':
        return {
          backgroundColor: '#ffffff',
          padding: '20px',
          marginBottom: '24px',
          borderRadius: 0,
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        };
      default:
        return {
          backgroundColor: '#ffffff',
          borderRadius: 0,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e2e8f0',
        };
    }
  };

  if (variant === 'header') {
    return (
      <Box sx={getCardStyles()} {...props}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {icon && (
              <Box sx={{ 
                width: 48, 
                height: 48, 
                bgcolor: '#f59e0b', 
                borderRadius: 0, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                mr: 2
              }}>
                {icon}
              </Box>
            )}
            <Box>
              {title && (
                <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography variant="body1" sx={{ opacity: 0.9, fontSize: '1.125rem' }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Box>
          {action && (
            <Box>
              {action}
            </Box>
          )}
        </Box>
      </Box>
    );
  }

  if (variant === 'search-filter') {
    return (
      <Box sx={getCardStyles()} {...props}>
        {children}
      </Box>
    );
  }

  // For default variant, use Card component with proper typing
  const { component, ...cardProps } = props;
  return (
    <Card component={component || 'div'} sx={getCardStyles()} {...cardProps}>
      <CardContent sx={{ p: 0 }}>
        {children}
      </CardContent>
    </Card>
  );
};

export default CustomCard;
