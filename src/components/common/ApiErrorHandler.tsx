import React from 'react';
import { Alert, AlertTitle, Button, Box } from '@mui/material';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

interface ApiErrorHandlerProps {
  error: string | null;
  onRetry?: () => void;
  showRetryButton?: boolean;
  variant?: 'standard' | 'filled' | 'outlined';
}

export const ApiErrorHandler: React.FC<ApiErrorHandlerProps> = ({
  error,
  onRetry,
  showRetryButton = true,
  variant = 'standard',
}) => {
  if (!error) return null;

  const getErrorIcon = () => {
    if (error.includes('Network error') || error.includes('Failed to fetch')) {
      return <WifiOff size={20} />;
    }
    return <Wifi size={20} />;
  };

  const getErrorTitle = () => {
    if (error.includes('Network error') || error.includes('Failed to fetch')) {
      return 'Connection Error';
    }
    if (error.includes('timeout')) {
      return 'Request Timeout';
    }
    if (error.includes('401') || error.includes('Unauthorized')) {
      return 'Authentication Error';
    }
    if (error.includes('403') || error.includes('Forbidden')) {
      return 'Access Denied';
    }
    if (error.includes('404') || error.includes('Not Found')) {
      return 'Not Found';
    }
    if (error.includes('500') || error.includes('Internal Server Error')) {
      return 'Server Error';
    }
    return 'Error';
  };

  const getErrorMessage = () => {
    if (error.includes('Network error') || error.includes('Failed to fetch')) {
      return 'Please check your internet connection and try again.';
    }
    if (error.includes('timeout')) {
      return 'The request took too long to complete. Please try again.';
    }
    if (error.includes('401') || error.includes('Unauthorized')) {
      return 'Please log in again to continue.';
    }
    if (error.includes('403') || error.includes('Forbidden')) {
      return 'You don\'t have permission to access this resource.';
    }
    if (error.includes('404') || error.includes('Not Found')) {
      return 'The requested resource could not be found.';
    }
    if (error.includes('500') || error.includes('Internal Server Error')) {
      return 'Something went wrong on our end. Please try again later.';
    }
    return error;
  };

  return (
    <Alert 
      severity="error" 
      variant={variant}
      icon={getErrorIcon()}
      sx={{ 
        borderRadius: 2,
        '& .MuiAlert-message': {
          width: '100%'
        }
      }}
    >
      <AlertTitle sx={{ fontWeight: 600 }}>
        {getErrorTitle()}
      </AlertTitle>
      
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box flex={1}>
          {getErrorMessage()}
        </Box>
        
        {showRetryButton && onRetry && (
          <Button
            size="small"
            onClick={onRetry}
            startIcon={<RefreshCw size={16} />}
            sx={{
              ml: 2,
              textTransform: 'none',
              fontWeight: 500,
            }}
          >
            Retry
          </Button>
        )}
      </Box>
    </Alert>
  );
};