import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import API_CONFIG from '../config/api';

const FormContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 15px;
  box-shadow: ${props => props.theme.shadows.small};
  margin-bottom: 2rem;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, #2e7d32, #81c784);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.3s ease;
  }
  
  &:hover::before {
    transform: scaleX(1);
  }
`;

const FormTitle = styled(motion.h3)`
  color: #2e7d32;
  margin-bottom: 1.5rem;
  text-align: center;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const InputGroup = styled(motion.div)`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
  font-weight: 500;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: ${props => props.theme.colors.background};
  color: ${props => props.theme.colors.text};
  
  &:focus {
    border-color: #2e7d32;
    box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
    outline: none;
  }
  
  &::placeholder {
    color: #999;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1rem;
`;

const Button = styled(motion.button)`
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: linear-gradient(135deg, #2e7d32, #4caf50);
    color: white;
    
    &:hover {
      background: linear-gradient(135deg, #1b5e20, #2e7d32);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
    }
    
    &:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }
  }
  
  &.secondary {
    background: transparent;
    color: #2e7d32;
    border: 2px solid #2e7d32;
    
    &:hover {
      background: #2e7d32;
      color: white;
      transform: translateY(-2px);
    }
  }
`;

const StatusMessage = styled(motion.div)`
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
  text-align: center;
  font-weight: 500;
  
  &.success {
    background: #e8f5e8;
    color: #2e7d32;
    border: 1px solid #4caf50;
  }
  
  &.error {
    background: #ffebee;
    color: #c62828;
    border: 1px solid #f44336;
  }
  
  &.loading {
    background: #e3f2fd;
    color: #1976d2;
    border: 1px solid #2196f3;
  }
`;

const SensorDataForm = ({ onDataSent }) => {
  const [formData, setFormData] = useState({
    temp: '',
    hum: '',
    soil: ''
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear status when user starts typing
    if (status.message) {
      setStatus({ type: '', message: '' });
    }
  };

  const validateForm = () => {
    const { temp, hum, soil } = formData;
    
    if (!temp || !hum || !soil) {
      setStatus({ type: 'error', message: 'All fields are required' });
      return false;
    }
    
    if (isNaN(temp) || isNaN(hum) || isNaN(soil)) {
      setStatus({ type: 'error', message: 'All values must be numeric' });
      return false;
    }
    
    if (temp < -50 || temp > 60) {
      setStatus({ type: 'error', message: 'Temperature must be between -50°C and 60°C' });
      return false;
    }
    
    if (hum < 0 || hum > 100) {
      setStatus({ type: 'error', message: 'Humidity must be between 0% and 100%' });
      return false;
    }
    
    if (soil < 0 || soil > 100) {
      setStatus({ type: 'error', message: 'Soil moisture must be between 0% and 100%' });
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    setStatus({ type: 'loading', message: 'Sending data...' });
    
    try {
      // Use configuration for server URL
      const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SENSOR_DATA}?temp=${formData.temp}&hum=${formData.hum}&soil=${formData.soil}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      
      if (response.ok) {
        setStatus({ 
          type: 'success', 
          message: 'Sensor data sent successfully!' 
        });
        
        // Call callback if provided
        if (onDataSent) {
          onDataSent(result.data);
        }
        
        // Reset form after successful submission
        setTimeout(() => {
          setFormData({ temp: '', hum: '', soil: '' });
          setStatus({ type: '', message: '' });
        }, 2000);
        
      } else {
        setStatus({ 
          type: 'error', 
          message: result.error || 'Failed to send data' 
        });
      }
    } catch (error) {
      console.error('Error sending data:', error);
      setStatus({ 
        type: 'error', 
        message: 'Network error. Please check if the server is running.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ temp: '', hum: '', soil: '' });
    setStatus({ type: '', message: '' });
  };

  const generateRandomData = () => {
    setFormData({
      temp: (Math.random() * 40 + 10).toFixed(1), // 10-50°C
      hum: (Math.random() * 60 + 30).toFixed(1),  // 30-90%
      soil: (Math.random() * 70 + 20).toFixed(1)  // 20-90%
    });
  };

  return (
    <FormContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <FormTitle
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        Send Sensor Data
      </FormTitle>
      
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <InputGroup
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Label htmlFor="temp">Temperature (°C)</Label>
            <Input
              type="number"
              id="temp"
              name="temp"
              value={formData.temp}
              onChange={handleInputChange}
              placeholder="e.g., 25.5"
              step="0.1"
              min="-50"
              max="60"
            />
          </InputGroup>
          
          <InputGroup
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Label htmlFor="hum">Humidity (%)</Label>
            <Input
              type="number"
              id="hum"
              name="hum"
              value={formData.hum}
              onChange={handleInputChange}
              placeholder="e.g., 65.0"
              step="0.1"
              min="0"
              max="100"
            />
          </InputGroup>
          
          <InputGroup
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Label htmlFor="soil">Soil Moisture (%)</Label>
            <Input
              type="number"
              id="soil"
              name="soil"
              value={formData.soil}
              onChange={handleInputChange}
              placeholder="e.g., 42.0"
              step="0.1"
              min="0"
              max="100"
            />
          </InputGroup>
        </FormGrid>
        
        <ButtonContainer>
          <Button
            type="button"
            className="secondary"
            onClick={generateRandomData}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Generate Sample Data
          </Button>
          
          <Button
            type="button"
            className="secondary"
            onClick={handleReset}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Reset
          </Button>
          
          <Button
            type="submit"
            className="primary"
            disabled={isLoading}
            whileHover={{ scale: isLoading ? 1 : 1.05 }}
            whileTap={{ scale: isLoading ? 1 : 0.95 }}
          >
            {isLoading ? 'Sending...' : 'Send Data'}
          </Button>
        </ButtonContainer>
      </form>
      
      {status.message && (
        <StatusMessage
          className={status.type}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          {status.message}
        </StatusMessage>
      )}
    </FormContainer>
  );
};

export default SensorDataForm;