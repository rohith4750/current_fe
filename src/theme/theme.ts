import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light', // Keep light mode for better text readability
    primary: {
      main: '#01042E', // Deep navy blue for buttons and accents
      light: '#1a1f5c',
      dark: '#00021a',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#ffffff', // White as secondary
      light: '#ffffff',
      dark: '#f0f0f0',
      contrastText: '#01042E',
    },
    success: {
      main: '#10b981', // Green
      light: '#34d399',
      dark: '#059669',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#f59e0b', // Yellow
      light: '#fbbf24',
      dark: '#d97706',
      contrastText: '#ffffff',
    },
    error: {
      main: '#ef4444', // Red
      light: '#f87171',
      dark: '#dc2626',
      contrastText: '#ffffff',
    },
    background: {
      default: '#ffffff', // Keep white background for better performance
      paper: '#ffffff', // White paper background
    },
    text: {
      primary: '#1e293b', // Dark text for better readability
      secondary: '#475569', // Medium gray text
    },
    grey: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
    divider: '#e2e8f0',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.25rem',
      lineHeight: 1.2,
      color: '#1e293b', // Keep dark text for headers
    },
    h2: {
      fontWeight: 700,
      fontSize: '1.875rem',
      lineHeight: 1.3,
      color: '#1e293b',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
      color: '#1e293b',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem',
      lineHeight: 1.4,
      color: '#1e293b',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.125rem',
      lineHeight: 1.4,
      color: '#1e293b',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      lineHeight: 1.4,
      color: '#1e293b',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: '#475569', // Keep readable text color
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
      color: '#475569',
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.5,
      color: '#64748b',
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 0, // Remove global border radius to eliminate curves
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Remove curves from all buttons
          fontWeight: 600,
          padding: '12px 24px', // Consistent padding
          fontSize: '0.875rem',
          minHeight: '48px', // Consistent height for all buttons
          minWidth: '120px', // Consistent minimum width
          boxShadow: 'none', // Remove default shadows
          transition: 'all 0.2s ease-in-out',
          textTransform: 'none', // No uppercase transformation
          border: '2px solid', // Consistent border width
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 12px rgba(1, 4, 46, 0.2)',
          },
          '&:focus': {
            outline: 'none',
            boxShadow: '0 0 0 3px rgba(1, 4, 46, 0.1)',
          },
        },
        contained: {
          background: '#01042E', // Use primary color for all contained buttons
          color: '#ffffff',
          borderColor: '#01042E',
          '&:hover': {
            background: '#00021a', // Darker shade on hover
            borderColor: '#00021a',
          },
          '&:active': {
            background: '#00021a',
            borderColor: '#00021a',
          },
        },
        outlined: {
          borderWidth: '2px', // Consistent border width
          borderColor: '#01042E', // Use primary color for borders
          color: '#01042E', // Use primary color for text
          backgroundColor: 'transparent',
          '&:hover': {
            borderColor: '#01042E',
            backgroundColor: 'rgba(1, 4, 46, 0.04)', // Very light primary color
            transform: 'translateY(-1px)',
          },
          '&:active': {
            backgroundColor: 'rgba(1, 4, 46, 0.08)',
          },
        },
        text: {
          color: '#01042E', // Use primary color for text buttons
          borderColor: 'transparent',
          backgroundColor: 'transparent',
          '&:hover': {
            backgroundColor: 'rgba(1, 4, 46, 0.04)', // Very light primary color
            borderColor: 'rgba(1, 4, 46, 0.1)',
          },
          '&:active': {
            backgroundColor: 'rgba(1, 4, 46, 0.08)',
          },
        },
        // Size variants for consistent dimensions
        sizeSmall: {
          padding: '8px 16px',
          minHeight: '36px',
          minWidth: '100px',
          fontSize: '0.75rem',
        },
        sizeLarge: {
          padding: '16px 32px',
          minHeight: '56px',
          minWidth: '140px',
          fontSize: '1rem',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Remove curves from all cards
          backgroundColor: '#ffffff',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e2e8f0',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
            borderColor: '#01042E', // Use primary color on hover
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 0, // Remove curves from all inputs
            backgroundColor: '#ffffff',
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#01042E', // Use primary color on hover
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#01042E', // Use primary color when focused
              borderWidth: 2,
            },
          },
          '& .MuiInputLabel-root': {
            color: '#64748b',
            '&.Mui-focused': {
              color: '#01042E', // Use primary color when focused
            },
          },
          '& .MuiInputBase-input': {
            color: '#1e293b', // Keep readable text color
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Remove curves from all papers
          backgroundColor: '#ffffff',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Remove curves from chips
          fontWeight: 600,
          fontSize: '0.75rem',
          backgroundColor: '#f1f5f9',
          color: '#1e293b',
          border: '1px solid #e2e8f0',
          minHeight: '32px', // Consistent height
          '&.MuiChip-colorPrimary': {
            backgroundColor: '#01042E', // Use primary color
            color: '#ffffff',
            borderColor: '#01042E',
          },
          '&.MuiChip-colorSuccess': {
            backgroundColor: '#10b981',
            color: '#ffffff',
            borderColor: '#10b981',
          },
          '&.MuiChip-colorWarning': {
            backgroundColor: '#f59e0b',
            color: '#ffffff',
            borderColor: '#f59e0b',
          },
          '&.MuiChip-colorError': {
            backgroundColor: '#ef4444',
            color: '#ffffff',
            borderColor: '#ef4444',
          },
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          },
        },
        sizeSmall: {
          minHeight: '24px',
          fontSize: '0.625rem',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Remove curves from icon buttons
          color: '#01042E', // Use primary color for icons
          transition: 'all 0.2s ease-in-out',
          minWidth: '48px', // Consistent dimensions
          minHeight: '48px',
          border: '2px solid transparent', // Consistent border structure
          '&:hover': {
            backgroundColor: 'rgba(1, 4, 46, 0.08)', // Light primary color
            transform: 'scale(1.05)',
            borderColor: '#01042E', // Show border on hover
          },
          '&:active': {
            backgroundColor: 'rgba(1, 4, 46, 0.12)',
            transform: 'scale(1.02)',
          },
          '&:focus': {
            outline: 'none',
            boxShadow: '0 0 0 3px rgba(1, 4, 46, 0.1)',
          },
        },
        sizeSmall: {
          minWidth: '36px',
          minHeight: '36px',
        },
        sizeLarge: {
          minWidth: '56px',
          minHeight: '56px',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #01042E 0%, #1a1f5c 100%)', // Use primary color for app bar
          boxShadow: '0 4px 20px rgba(1, 4, 46, 0.15)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#01042E', // Use primary color for sidebar
          borderRight: 'none', // Remove white border
          boxShadow: '4px 0 20px rgba(0, 0, 0, 0.1)',
          borderRadius: 0, // Force no curves on sidebar
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Force no curves on sidebar navigation items
          '&:hover': {
            borderRadius: 0, // Force no curves on hover
          },
          '&.Mui-selected': {
            borderRadius: 0, // Force no curves when selected
          },
        },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Force no curves on list items
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#f8fafc',
            color: '#1e293b',
            fontWeight: 600,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #e2e8f0',
          color: '#1e293b', // Keep readable text color
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: 'rgba(1, 4, 46, 0.02)', // Very light primary color on hover
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          color: '#1e293b',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          color: '#1e293b',
          borderBottom: '1px solid #e2e8f0',
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          color: '#475569',
        },
      },
    },
    MuiFormControl: {
      styleOverrides: {
        root: {
          '& .MuiInputLabel-root': {
            color: '#64748b',
            '&.Mui-focused': {
              color: '#01042E', // Use primary color when focused
            },
          },
          '& .MuiSelect-select': {
            color: '#1e293b', // Keep readable text color
          },
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#cbd5e1',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          '& .MuiSelect-icon': {
            color: '#01042E', // Use primary color for select icon
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: 'rgba(1, 4, 46, 0.04)', // Light primary color on hover
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(1, 4, 46, 0.08)', // Slightly more primary color when selected
            '&:hover': {
              backgroundColor: 'rgba(1, 4, 46, 0.12)',
            },
          },
        },
      },
    },
    MuiSnackbar: {
      styleOverrides: {
        root: {
          '& .MuiAlert-root': {
            backgroundColor: '#ffffff',
            color: '#1e293b',
            border: '1px solid #e2e8f0',
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          color: '#1e293b',
          '&.MuiAlert-standardSuccess': {
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            color: '#10b981',
            border: '1px solid rgba(16, 185, 129, 0.3)',
          },
          '&.MuiAlert-standardError': {
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            color: '#ef4444',
            border: '1px solid rgba(239, 68, 68, 0.3)',
          },
          '&.MuiAlert-standardWarning': {
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            color: '#f59e0b',
            border: '1px solid rgba(245, 158, 11, 0.3)',
          },
          '&.MuiAlert-standardInfo': {
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            color: '#3b82f6',
            border: '1px solid rgba(59, 130, 246, 0.3)',
          },
        },
      },
    },
    // Consistent table styling
    MuiTable: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          borderRadius: 0,
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
        },
      },
    },
  },
});

export default theme;
