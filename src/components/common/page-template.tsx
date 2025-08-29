import React from 'react';
import { Box, Typography, Button, BoxProps } from '@mui/material';
import { Add } from '@mui/icons-material';
import CustomCard from './custom-card';
import PageLayout from './page-layout';

interface PageTemplateProps extends BoxProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  actionButton?: React.ReactNode;
  children: React.ReactNode;
}

const PageTemplate: React.FC<PageTemplateProps> = ({ 
  title, 
  subtitle, 
  icon, 
  actionButton,
  children, 
  ...props 
}) => {
  return (
    <PageLayout {...props}>
      {/* Header */}
      <CustomCard variant="header" icon={icon} action={actionButton}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9, fontSize: '1.125rem' }}>
          {subtitle}
        </Typography>
      </CustomCard>

      {/* Page Content */}
      {children}
    </PageLayout>
  );
};

export default PageTemplate;
