import React from 'react';
import {
  TextField,
  TextFieldProps,
  InputAdornment
} from '@mui/material';
import { styled } from '@mui/material/styles';

// Custom text field props interface
interface CustomTextFieldProps extends Omit<TextFieldProps, 'variant'> {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number';
  required?: boolean;
  error?: boolean;
  helperText?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
}

// Styled text field with custom styling
const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 8,
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.primary.main,
        borderWidth: 2
      }
    },
    '&.Mui-focused': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.primary.main,
        borderWidth: 2
      }
    }
  },
  '& .MuiInputLabel-root': {
    '&.Mui-focused': {
      color: theme.palette.primary.main
    }
  },
  '& .MuiFormHelperText-root': {
    marginLeft: 0,
    marginRight: 0,
    fontSize: '0.75rem',
    lineHeight: 1.33
  }
}));

const CustomTextField: React.FC<CustomTextFieldProps> = ({
  label,
  name,
  type = 'text',
  required = false,
  error = false,
  helperText,
  placeholder,
  multiline = false,
  rows = 4,
  disabled = false,
  fullWidth = true,
  size = 'medium',
  startAdornment,
  endAdornment,
  ...otherProps
}) => {
  // Determine input props based on type
  const getInputProps = () => {
    const baseProps = {
      'aria-label': label,
      placeholder: placeholder || label
    };

    if (type === 'number') {
      return {
        ...baseProps,
        inputProps: {
          min: 0,
          step: 'any'
        }
      };
    }

    return baseProps;
  };

  return (
    <StyledTextField
      label={label}
      name={name}
      type={type}
      required={required}
      error={error}
      helperText={helperText}
      multiline={multiline}
      rows={multiline ? rows : undefined}
      disabled={disabled}
      fullWidth={fullWidth}
      size={size}
      variant="outlined"
      InputProps={{
        startAdornment: startAdornment ? (
          <InputAdornment position="start">
            {startAdornment}
          </InputAdornment>
        ) : undefined,
        endAdornment: endAdornment ? (
          <InputAdornment position="end">
            {endAdornment}
          </InputAdornment>
        ) : undefined
      }}
      {...getInputProps()}
      {...otherProps}
    />
  );
};

export default CustomTextField;
