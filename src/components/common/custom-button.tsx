import React from 'react';
import { Button, ButtonProps, CircularProgress } from '@mui/material';
import { styled } from '@mui/material/styles';

// Extended button props interface
interface CustomButtonProps extends Omit<ButtonProps, 'color'> {
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  onClick?: () => void;
  children: React.ReactNode;
}

// Styled button with custom colors
const StyledButton = styled(Button, {
  shouldForwardProp: (prop) => !['customColor'].includes(prop as string)
})<{ customColor?: string }>(({ theme, customColor }) => ({
  '&.MuiButton-contained': {
    backgroundColor: customColor || theme.palette.primary.main,
    color: theme.palette.common.white,
    '&:hover': {
      backgroundColor: customColor || theme.palette.primary.dark,
    },
    '&:disabled': {
      backgroundColor: theme.palette.action.disabledBackground,
      color: theme.palette.action.disabled,
    },
  },
  '&.MuiButton-outlined': {
    borderColor: customColor || theme.palette.primary.main,
    color: customColor || theme.palette.primary.main,
    '&:hover': {
      borderColor: customColor || theme.palette.primary.dark,
      backgroundColor: customColor || theme.palette.primary.main,
      color: theme.palette.common.white,
    },
  },
  '&.MuiButton-text': {
    color: customColor || theme.palette.primary.main,
    '&:hover': {
      backgroundColor: customColor || theme.palette.primary.main,
      color: theme.palette.common.white,
    },
  },
}));

const CustomButton: React.FC<CustomButtonProps> = ({
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  startIcon,
  endIcon,
  onClick,
  children,
  ...otherProps
}) => {
  // Map custom colors to theme colors
  const getColorValue = (color: string) => {
    switch (color) {
      case 'success':
        return '#2e7d32';
      case 'warning':
        return '#ed6c02';
      case 'error':
        return '#d32f2f';
      case 'secondary':
        return '#dc004e';
      default:
        return '#1976d2';
    }
  };

  const colorValue = getColorValue(color);

  // Determine which icon to show
  const getStartIcon = () => {
    if (loading) {
      return <CircularProgress size={20} color="inherit" />;
    }
    return startIcon;
  };

  const getEndIcon = () => {
    if (loading) {
      return null;
    }
    return endIcon;
  };

  return (
    <StyledButton
      variant={variant}
      size={size}
      disabled={disabled || loading}
      startIcon={getStartIcon()}
      endIcon={getEndIcon()}
      onClick={onClick}
      customColor={colorValue}
      {...otherProps}
    >
      {children}
    </StyledButton>
  );
};

export default CustomButton;
