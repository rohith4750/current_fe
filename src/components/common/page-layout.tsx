import React from 'react';
import { Box, BoxProps } from '@mui/material';

interface PageLayoutProps extends BoxProps {
  children: React.ReactNode;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children, ...props }) => {
  return (
    <Box
      sx={{
        p: 3,
        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
        minHeight: '100vh',
        borderRadius: 0,
      }}
      {...props}
    >
      {children}
    </Box>
  );
};

export default PageLayout;
