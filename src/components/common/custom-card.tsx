import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  CardProps
} from '@mui/material';
import { styled } from '@mui/material/styles';

// Custom card props interface
interface CustomCardProps extends Omit<CardProps, 'variant'> {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  elevation?: number;
  variant?: 'elevation' | 'outlined';
}

// Styled card with custom elevation
const StyledCard = styled(Card, {
  shouldForwardProp: (prop) => !['customElevation'].includes(prop as string)
})<{ customElevation?: number }>(({ theme, customElevation }) => ({
  borderRadius: 12,
  boxShadow: customElevation 
    ? `0 ${customElevation}px ${customElevation * 2}px rgba(0,0,0,0.1)`
    : '0 2px 8px rgba(0,0,0,0.1)',
  transition: 'box-shadow 0.3s ease-in-out',
  '&:hover': {
    boxShadow: customElevation 
      ? `0 ${customElevation + 2}px ${(customElevation + 2) * 2}px rgba(0,0,0,0.15)`
      : '0 4px 12px rgba(0,0,0,0.15)',
  },
}));

const CustomCard: React.FC<CustomCardProps> = ({
  title,
  subtitle,
  actions,
  children,
  elevation = 1,
  variant = 'elevation',
  ...otherProps
}) => {
  return (
    <StyledCard
      variant={variant}
      customElevation={variant === 'elevation' ? elevation : 0}
      {...otherProps}
    >
      {(title || subtitle) && (
        <CardContent sx={{ pb: 1 }}>
          {title && (
            <Typography
              variant="h5"
              component="h3"
              color="text.primary"
              gutterBottom
              sx={{
                fontWeight: 600,
                fontSize: '1.25rem',
                lineHeight: 1.4
              }}
            >
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                fontSize: '0.875rem',
                lineHeight: 1.43,
                mb: 1
              }}
            >
              {subtitle}
            </Typography>
          )}
        </CardContent>
      )}
      
      <CardContent sx={{ pt: title || subtitle ? 0 : 2 }}>
        {children}
      </CardContent>
      
      {actions && (
        <CardActions sx={{ pt: 0, pb: 2, px: 2 }}>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {actions}
          </Box>
        </CardActions>
      )}
    </StyledCard>
  );
};

export default CustomCard;
