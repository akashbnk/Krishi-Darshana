import API_CONFIG from '../config/api';

class SensorService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
  }

  // Get latest sensor readings
  async getLatestData() {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/latest`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching latest data:', error);
      throw error;
    }
  }

  // Get recent data for a specific device
  async getRecentData(deviceId = 'esp32', limit = 10) {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/recent/${deviceId}?limit=${limit}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching recent data:', error);
      throw error;
    }
  }

  // Get statistics
  async getStatistics() {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/stats`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching statistics:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/health`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error checking server health:', error);
      throw error;
    }
  }

  // Send sensor data (for testing)
  async sendSensorData(temperature, humidity, soilMoisture) {
    try {
      const url = `${this.baseURL}/data?temp=${temperature}&hum=${humidity}&soil=${soilMoisture}`;
      const response = await fetch(url);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending sensor data:', error);
      throw error;
    }
  }

  // Get comprehensive soil analysis
  async getSoilAnalysis() {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/soil-analysis`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching soil analysis:', error);
      throw error;
    }
  }

  // Get soil type prediction
  async getSoilType() {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/soil-type`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching soil type:', error);
      throw error;
    }
  }

  // Get rainfall estimation
  async getRainfallEstimate() {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/rainfall-estimate`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching rainfall estimate:', error);
      throw error;
    }
  }

  // Get pH estimation
  async getPHEstimate() {
    try {
      const response = await fetch(`${this.baseURL}/api/v1/ph-estimate`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching pH estimate:', error);
      throw error;
    }
  }
}

const sensorService = new SensorService();
export default sensorService;