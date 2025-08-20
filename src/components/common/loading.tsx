import React from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Backdrop
} from '@mui/material';

// Loading component props interface
interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary';
  text?: string;
  fullScreen?: boolean;
}

const Loading: React.FC<LoadingProps> = ({
  size = 'medium',
  color = 'primary',
  text,
  fullScreen = false
}) => {
  // Map size to actual pixel values
  const getSizeValue = (size: string) => {
    switch (size) {
      case 'small':
        return 24;
      case 'large':
        return 48;
      default:
        return 32;
    }
  };

  const sizeValue = getSizeValue(size);

  // Full screen loading with backdrop
  if (fullScreen) {
    return (
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: 'rgba(0, 0, 0, 0.8)'
        }}
        open={true}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2
          }}
        >
          <CircularProgress
            size={sizeValue * 1.5}
            color={color}
            thickness={4}
          />
          {text && (
            <Typography
              variant="h6"
              color="white"
              sx={{
                fontWeight: 500,
                textAlign: 'center'
              }}
            >
              {text}
            </Typography>
          )}
        </Box>
      </Backdrop>
    );
  }

  // Inline loading
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        py: 4
      }}
    >
      <CircularProgress
        size={sizeValue}
        color={color}
        thickness={4}
      />
      {text && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            textAlign: 'center',
            fontSize: '0.875rem',
            lineHeight: 1.43
          }}
        >
          {text}
        </Typography>
      )}
    </Box>
  );
};

export default Loading;
