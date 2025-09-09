import React, { useState } from 'react';
import { useUrlContext } from '../context/UrlContext';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Link as LinkIcon
} from '@mui/icons-material';

// Validation functions
const validateUrl = (url) => {
  try {
    new URL(url);
    return { isValid: true, error: null };
  } catch {
    return { isValid: false, error: 'Please enter a valid URL (e.g., https://example.com)' };
  }
};

const validateValidityPeriod = (period) => {
  if (!period) return { isValid: true, error: null };
  const num = parseInt(period);
  if (isNaN(num) || num <= 0) {
    return { isValid: false, error: 'Validity period must be a positive integer' };
  }
  return { isValid: true, error: null };
};

const validateShortcode = (shortcode) => {
  if (!shortcode) return { isValid: true, error: null };
  if (shortcode.length < 3 || shortcode.length > 20) {
    return { isValid: false, error: 'Shortcode must be between 3 and 20 characters' };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(shortcode)) {
    return { isValid: false, error: 'Shortcode can only contain letters, numbers, hyphens, and underscores' };
  }
  return { isValid: true, error: null };
};

// Mock API function to simulate URL shortening
const shortenUrl = async (originalUrl, validityPeriod, preferredShortcode) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Generate a random shortcode if not provided
  const shortcode = preferredShortcode || Math.random().toString(36).substring(2, 8);
  
  // Calculate expiry date
  const expiryDate = new Date();
  expiryDate.setMinutes(expiryDate.getMinutes() + (validityPeriod || 60));
  
  return {
    shortUrl: `${window.location.origin}/r/${shortcode}`,
    originalUrl,
    shortcode,
    expiryDate: expiryDate.toISOString(),
    createdAt: new Date().toISOString()
  };
};

function UrlShortener() {
  const { addShortenedUrl } = useUrlContext();
  const [urls, setUrls] = useState([
    { id: 1, originalUrl: '', validityPeriod: '', shortcode: '', errors: {} }
  ]);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const addUrlField = () => {
    if (urls.length < 5) {
      setUrls([...urls, { 
        id: Date.now(), 
        originalUrl: '', 
        validityPeriod: '', 
        shortcode: '', 
        errors: {} 
      }]);
    }
  };

  const removeUrlField = (id) => {
    if (urls.length > 1) {
      setUrls(urls.filter(url => url.id !== id));
    }
  };

  const updateUrlField = (id, field, value) => {
    setUrls(urls.map(url => {
      if (url.id === id) {
        const updatedUrl = { ...url, [field]: value };
        
        // Validate the field
        let validation = { isValid: true, error: null };
        switch (field) {
          case 'originalUrl':
            validation = validateUrl(value);
            break;
          case 'validityPeriod':
            validation = validateValidityPeriod(value);
            break;
          case 'shortcode':
            validation = validateShortcode(value);
            break;
          default:
            validation = { isValid: true, error: null };
            break;
        }
        
        updatedUrl.errors = { ...url.errors, [field]: validation.error };
        return updatedUrl;
      }
      return url;
    }));
  };

  const validateAllUrls = () => {
    let allValid = true;
    const updatedUrls = urls.map(url => {
      const urlValidation = validateUrl(url.originalUrl);
      const periodValidation = validateValidityPeriod(url.validityPeriod);
      const shortcodeValidation = validateShortcode(url.shortcode);
      
      const errors = {
        originalUrl: urlValidation.error,
        validityPeriod: periodValidation.error,
        shortcode: shortcodeValidation.error
      };
      
      if (urlValidation.error || periodValidation.error || shortcodeValidation.error) {
        allValid = false;
      }
      
      return { ...url, errors };
    });
    
    setUrls(updatedUrls);
    return allValid;
  };

  const handleSubmit = async () => {
    setError(null);
    
    if (!validateAllUrls()) {
      setError('Please fix all validation errors before submitting');
      return;
    }

    const validUrls = urls.filter(url => url.originalUrl.trim());
    if (validUrls.length === 0) {
      setError('Please enter at least one URL to shorten');
      return;
    }

    setIsLoading(true);
    
    try {
      const promises = validUrls.map(url => 
        shortenUrl(url.originalUrl, url.validityPeriod, url.shortcode)
      );
      
      const newResults = await Promise.all(promises);
      
      // Add each result to the context for statistics
      newResults.forEach(result => {
        addShortenedUrl(result);
      });
      
      setResults(newResults);
    } catch (err) {
      setError('Failed to shorten URLs. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        URL Shortener
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Shorten up to 5 URLs concurrently. Provide the original URL, optional validity period (in minutes), and optional preferred shortcode.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" component="h2">
            URL Input Form
          </Typography>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={addUrlField}
            disabled={urls.length >= 5}
            size="small"
          >
            Add URL ({urls.length}/5)
          </Button>
        </Box>

        <Grid container spacing={3}>
          {urls.map((url, index) => (
            <Grid item xs={12} key={url.id}>
              <Card variant="outlined">
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle1" color="primary">
                      URL #{index + 1}
                    </Typography>
                    {urls.length > 1 && (
                      <IconButton 
                        size="small" 
                        onClick={() => removeUrlField(url.id)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Original URL *"
                        value={url.originalUrl}
                        onChange={(e) => updateUrlField(url.id, 'originalUrl', e.target.value)}
                        error={!!url.errors.originalUrl}
                        helperText={url.errors.originalUrl}
                        placeholder="https://example.com"
                        variant="outlined"
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Validity Period (minutes)"
                        value={url.validityPeriod}
                        onChange={(e) => updateUrlField(url.id, 'validityPeriod', e.target.value)}
                        error={!!url.errors.validityPeriod}
                        helperText={url.errors.validityPeriod || "Optional (default: 60 minutes)"}
                        type="number"
                        variant="outlined"
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Preferred Shortcode"
                        value={url.shortcode}
                        onChange={(e) => updateUrlField(url.id, 'shortcode', e.target.value)}
                        error={!!url.errors.shortcode}
                        helperText={url.errors.shortcode || "Optional (3-20 characters)"}
                        variant="outlined"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={isLoading}
            sx={{ minWidth: 200 }}
          >
            {isLoading ? 'Shortening URLs...' : 'Shorten URLs'}
          </Button>
        </Box>
      </Paper>

      {results.length > 0 && (
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <LinkIcon sx={{ mr: 1 }} />
            Shortened URLs
          </Typography>
          
          <Grid container spacing={2}>
            {results.map((result, index) => (
              <Grid item xs={12} key={index}>
                <Card variant="outlined" sx={{ backgroundColor: 'grey.50' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Original URL:
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2, wordBreak: 'break-all' }}>
                          {result.originalUrl}
                        </Typography>
                        
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Shortened URL:
                        </Typography>
                        <Typography 
                          variant="h6" 
                          color="primary" 
                          sx={{ 
                            mb: 1, 
                            wordBreak: 'break-all',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                            '&:hover': {
                              color: 'primary.dark'
                            }
                          }}
                          onClick={() => window.open(result.shortUrl, '_blank')}
                        >
                          {result.shortUrl}
                        </Typography>
                      </Box>
                      
                      <Tooltip title="Copy to clipboard">
                        <IconButton 
                          onClick={() => copyToClipboard(result.shortUrl)}
                          size="small"
                        >
                          <CopyIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Chip 
                        label={`Expires: ${new Date(result.expiryDate).toLocaleString()}`}
                        size="small"
                        color="secondary"
                        variant="outlined"
                      />
                      <Chip 
                        label={`Shortcode: ${result.shortcode}`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      <Snackbar
        open={copySuccess}
        autoHideDuration={3000}
        onClose={() => setCopySuccess(false)}
        message="URL copied to clipboard!"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

export default UrlShortener;
