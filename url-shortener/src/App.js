import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Toolbar, Typography, Container, Tabs, Tab, Box } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { UrlProvider } from './context/UrlContext';
import UrlShortener from './components/UrlShortener';
import UrlStatistics from './components/UrlStatistics';
import UrlRedirect from './components/UrlRedirect';

// Create Material UI theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Blue color matching AFFORDMED branding
    },
    secondary: {
      main: '#4caf50', // Green color for accent
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

// Navigation component
function Navigation() {
  const location = useLocation();
  
  const getTabValue = () => {
    if (location.pathname === '/statistics') return 1;
    return 0;
  };

  return (
    <AppBar position="static" elevation={2}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          AFFORDMED
        </Typography>
        <Typography variant="subtitle2" sx={{ color: 'secondary.main', fontStyle: 'italic', mr: 2 }}>
          Technology, Innovation & Affordability
        </Typography>
        <Tabs value={getTabValue()} textColor="inherit">
          <Tab 
            label="URL Shortener" 
            component={RouterLink} 
            to="/" 
            sx={{ color: 'white' }}
          />
          <Tab 
            label="Statistics" 
            component={RouterLink} 
            to="/statistics" 
            sx={{ color: 'white' }}
          />
        </Tabs>
      </Toolbar>
    </AppBar>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <UrlProvider>
        <Router>
          <Box sx={{ flexGrow: 1 }}>
            <Navigation />
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
              <Routes>
                <Route path="/" element={<UrlShortener />} />
                <Route path="/statistics" element={<UrlStatistics />} />
                <Route path="/r/:shortcode" element={<UrlRedirect />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Container>
          </Box>
        </Router>
      </UrlProvider>
    </ThemeProvider>
  );
}

export default App;