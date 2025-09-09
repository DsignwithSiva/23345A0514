import React from 'react';
import { useUrlContext } from '../context/UrlContext';
import {
  Box,
  Paper,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Divider
} from '@mui/material';
import { Link as LinkIcon, ContentCopy as CopyIcon } from '@mui/icons-material';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

// Removed mock data in favor of live data from context/localStorage

function UrlStatistics() {
  const { shortenedUrls } = useUrlContext();

  // No click-data synthesis; we only display shortened URLs

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  // No loading UI required for this simple view

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        URL Shortener Statistics
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        View detailed statistics for all your shortened URLs, including click data and geographical information.
      </Typography>

      {shortenedUrls.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography>No shortened URLs yet. Create one on the URL Shortener page.</Typography>
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ p: 0 }}>
          <List dense disablePadding>
            {shortenedUrls.map((url, index) => (
              <React.Fragment key={url.id}>
                {index > 0 && <Divider component="li" />}
                <ListItem
                  secondaryAction={(
                    <Tooltip title="Copy short URL">
                      <IconButton edge="end" size="small" onClick={() => copyToClipboard(url.shortUrl)}>
                        <CopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                >
                  <ListItemButton onClick={() => window.open(url.originalUrl, '_blank')}>
                    <ListItemIcon>
                      <LinkIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={url.shortUrl}
                      secondary={(
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                          <Typography variant="caption" sx={{ wordBreak: 'break-all' }}>{url.originalUrl}</Typography>
                          <Chip label={`Created: ${formatDate(url.createdAt)}`} size="small" />
                          <Chip label={`Expires: ${formatDate(url.expiryDate)}`} size="small" color="secondary" variant="outlined" />
                        </Box>
                      )}
                    />
                  </ListItemButton>
                </ListItem>
              </React.Fragment>
            ))}
          </List>
        </Paper>
      )}

      {/* Summary removed per request; only list of short URLs is shown */}
    </Box>
  );
}

export default UrlStatistics;
