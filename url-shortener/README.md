# URL Shortener Application

A modern React-based URL shortener application built with Material UI, following the AFFORDMED requirements.

## Features

### URL Shortener Page
- Shorten up to 5 URLs concurrently
- Optional validity period (in minutes)
- Optional preferred shortcode
- Client-side validation for all inputs
- Real-time error handling and user feedback
- Clean, uncluttered Material UI design

### URL Statistics Page
- View all shortened URLs with creation and expiry dates
- Total click count for each shortened URL
- Detailed click data including:
  - Timestamp of each click
  - Source of the click (Direct, Social Media, Email, Search Engine)
  - Coarse-grained geographical location
- Summary statistics dashboard

## Technical Requirements Met

✅ **Error Handling**: Robust client-side error handling with user-friendly messages  
✅ **Running Environment**: Runs exclusively on http://localhost:3000  
✅ **User Experience**: Clean, uncluttered UI prioritizing key elements  
✅ **Styling Framework**: Uses Material UI exclusively  
✅ **Client-Side Validation**: Validates URL format, validity periods, and shortcodes  
✅ **Navigation**: Seamless navigation between pages  

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) to view the application

## Project Structure

```
src/
├── components/
│   ├── UrlShortener.js    # Main URL shortening functionality
│   └── UrlStatistics.js   # Statistics and analytics page
├── App.js                 # Main app with routing and navigation
└── index.js              # Application entry point
```

## Technologies Used

- React 18
- Material UI (MUI)
- React Router DOM
- Emotion (for styling)

## Validation Rules

- **URLs**: Must be valid HTTP/HTTPS URLs
- **Validity Period**: Must be a positive integer (optional, defaults to 60 minutes)
- **Shortcode**: 3-20 characters, alphanumeric with hyphens and underscores (optional)

## Mock Data

The application includes mock data for demonstration purposes. In a production environment, this would be replaced with actual API calls to a backend service.