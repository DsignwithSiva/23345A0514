import React, { createContext, useContext, useEffect, useState } from 'react';

const UrlContext = createContext();

export const useUrlContext = () => {
  const context = useContext(UrlContext);
  if (!context) {
    throw new Error('useUrlContext must be used within a UrlProvider');
  }
  return context;
};

export const UrlProvider = ({ children }) => {
  const [shortenedUrls, setShortenedUrls] = useState(() => {
    try {
      const stored = localStorage.getItem('shortenedUrls');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persist to localStorage whenever data changes
  useEffect(() => {
    try {
      localStorage.setItem('shortenedUrls', JSON.stringify(shortenedUrls));
    } catch {
      // ignore storage errors
    }
  }, [shortenedUrls]);

  const addShortenedUrl = (urlData) => {
    const newUrl = {
      id: Date.now() + Math.random(),
      ...urlData,
      totalClicks: 0,
      clickData: []
    };
    setShortenedUrls(prev => [newUrl, ...prev]);
    return newUrl;
  };

  const addClickData = (urlId, clickInfo) => {
    setShortenedUrls(prev => prev.map(url => {
      if (url.id === urlId) {
        const newClickData = {
          timestamp: new Date().toISOString(),
          source: clickInfo.source || 'Direct',
          location: clickInfo.location || 'Unknown Location'
        };
        return {
          ...url,
          totalClicks: url.totalClicks + 1,
          clickData: [newClickData, ...url.clickData]
        };
      }
      return url;
    }));
  };

  const getShortenedUrlById = (id) => {
    return shortenedUrls.find(url => url.id === id);
  };

  const getShortenedUrlByShortcode = (shortcode) => {
    if (!shortcode) return undefined;
    const codeLower = String(shortcode).toLowerCase();
    return shortenedUrls.find(url => String(url.shortcode).toLowerCase() === codeLower);
  };

  return (
    <UrlContext.Provider value={{
      shortenedUrls,
      addShortenedUrl,
      addClickData,
      getShortenedUrlById,
      getShortenedUrlByShortcode
    }}>
      {children}
    </UrlContext.Provider>
  );
};
