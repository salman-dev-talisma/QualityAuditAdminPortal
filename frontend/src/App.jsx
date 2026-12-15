import React from 'react';
import { CssBaseline, ThemeProvider, createTheme, Box } from '@mui/material';
import AdminConfigTable from './components/AdminConfigTable';

// Extracted Colors from Images
const THEME_COLORS = {
  primary: '#2684fc',    // The Indigo Blue from buttons
  background: '#F3F4F6', // Light Blue/Grey background
  textMain: '#101828',   // Dark headings
  textSec: '#667085',    // Grey subtext
  border: '#E4E7EC',     // Light borders
  successBg: '#ECFDF3',
  successText: '#027A48',
  errorBg: '#FEF3F2',
  errorText: '#B42318'
};

const theme = createTheme({
  typography: {
    fontFamily: '"Inter", "Lexend", sans-serif',
    h4: { fontWeight: 700, color: THEME_COLORS.textMain },
    h6: { fontWeight: 600, color: THEME_COLORS.textMain },
    body1: { color: THEME_COLORS.textSec },
    subtitle2: { fontWeight: 600, color: '#344054' },
  },
  palette: {
    background: { default: THEME_COLORS.background },
    primary: { main: THEME_COLORS.primary },
    text: { primary: THEME_COLORS.textMain, secondary: THEME_COLORS.textSec },
    divider: THEME_COLORS.border
  },
  shape: { borderRadius: 4 }, 
  components: {
    MuiButton: {
      styleOverrides: {
        root: { 
          textTransform: 'none', 
          borderRadius: '8px', 
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' }
        },
        contained: {
          backgroundColor: THEME_COLORS.primary,
          '&:hover': { backgroundColor: '#233040' }
        },
        outlined: {
          borderColor: '#D0D5DD',
          color: '#344054',
          '&:hover': { backgroundColor: '#F9FAFB', borderColor: '#D0D5DD' }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0px 1px 3px rgba(16, 24, 40, 0.1), 0px 1px 2px rgba(16, 24, 40, 0.06)',
          border: 'none',
          borderRadius: '16px'
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            '& fieldset': { borderColor: '#D0D5DD' },
            '&:hover fieldset': { borderColor: '#98A2B3' },
            '&.Mui-focused fieldset': { borderColor: THEME_COLORS.primary, borderWidth: 1 }
          }
        }
      }
    }
  }
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', py: 5, bgcolor: 'background.default' }}>
        <AdminConfigTable />
      </Box>
    </ThemeProvider>
  );
}

export default App;