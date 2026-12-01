// API Configuration
const API_CONFIG = {
  // Change this to your Flask server URL
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  
  // API endpoints
  ENDPOINTS: {
    SENSOR_DATA: '/data'
  },
  
  // Request timeout in milliseconds
  TIMEOUT: 10000
};

export default API_CONFIG;