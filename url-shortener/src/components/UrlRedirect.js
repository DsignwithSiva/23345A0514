import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUrlContext } from '../context/UrlContext';
import { Box, CircularProgress, Typography } from '@mui/material';

function UrlRedirect() {
  const { shortcode } = useParams();
  const navigate = useNavigate();
  const { getShortenedUrlByShortcode, addClickData } = useUrlContext();

  useEffect(() => {
    // Try context first
    let redirectUrl = getShortenedUrlByShortcode(shortcode);
    // Fallback to localStorage so fresh loads work
    if (!redirectUrl) {
      try {
        const stored = localStorage.getItem('shortenedUrls');
        const list = stored ? JSON.parse(stored) : [];
        const codeLower = String(shortcode).toLowerCase();
        redirectUrl = list.find(u => String(u.shortcode).toLowerCase() === codeLower);
      } catch {
        // ignore
      }
    }
    
    if (redirectUrl) {
      // Check if URL has expired
      const now = new Date();
      const expiryDate = new Date(redirectUrl.expiryDate);
      
      if (now > expiryDate) {
        // URL has expired, redirect to home with error
        navigate('/', { 
          state: { 
            error: 'This shortened URL has expired.' 
          } 
        });
        return;
      }
      
      // Add click data (best-effort only if in context)
      try {
        if (redirectUrl.id) {
          addClickData(redirectUrl.id, {
            source: 'Direct',
            location: 'Unknown Location'
          });
        }
      } catch {}
      
      // Redirect to original URL
      window.location.href = redirectUrl.originalUrl;
    } else {
      // Shortcode not found, redirect to home with error
      navigate('/', { 
        state: { 
          error: 'Shortened URL not found.' 
        } 
      });
    }
  }, [shortcode, getShortenedUrlByShortcode, addClickData, navigate]);

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        gap: 2
      }}
    >
      <CircularProgress size={60} />
      <Typography variant="h6" color="text.secondary">
        Redirecting to your destination...
      </Typography>
    </Box>
  );
}

export default UrlRedirect;
