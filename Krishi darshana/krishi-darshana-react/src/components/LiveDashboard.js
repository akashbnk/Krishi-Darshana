import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import sensorService from '../services/sensorService';
import useTilt from '../hooks/useTilt';

const DashboardContainer = styled(motion.div)`
  padding: 2rem;
  overflow: hidden;
`;

const DashboardTitle = styled(motion.h2)`
  color: #2e7d32;
  margin-bottom: 1.5rem;
  position: relative;
  display: inline-block;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 0;
    width: 100%;
    height: 3px;
    background: linear-gradient(90deg, #2e7d32, #81c784);
    transform-origin: left;
    transform: scaleX(0);
    transition: transform 0.6s ease;
  }
  
  &:hover::after {
    transform: scaleX(1);
  }
`;

const StatusIndicator = styled(motion.div)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
  
  &.online {
    background: #e8f5e8;
    color: #2e7d32;
    border: 1px solid #4caf50;
  }
  
  &.offline {
    background: #ffebee;
    color: #c62828;
    border: 1px solid #f44336;
  }
`;

const StatusDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  
  &.online {
    background: #4caf50;
    animation: pulse 2s infinite;
  }
  
  &.offline {
    background: #f44336;
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;

const SensorGrid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const SensorCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 1.5rem;
  border-radius: 15px;
  box-shadow: ${props => props.theme.shadows.small};
  text-align: center;
  position: relative;
  overflow: hidden;
  border-left: 4px solid ${props => props.color || '#2e7d32'};
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, ${props => props.color || '#2e7d32'}, ${props => props.color || '#81c784'});
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.3s ease;
  }
  
  &:hover::before {
    transform: scaleX(1);
  }
`;

const SensorTitle = styled(motion.h3)`
  margin-bottom: 0.5rem;
  color: ${props => props.theme.colors.primary};
  font-size: 1.1rem;
`;

const SensorValue = styled(motion.div)`
  font-size: 2.5rem;
  font-weight: bold;
  color: ${props => props.color || props.theme.colors.text};
  margin-bottom: 0.5rem;
`;

const SensorUnit = styled.span`
  font-size: 1rem;
  font-weight: normal;
  opacity: 0.8;
`;

const LastUpdated = styled(motion.div)`
  font-size: 0.8rem;
  color: ${props => props.theme.colors.text};
  opacity: 0.7;
  margin-top: 0.5rem;
`;

const StatsContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 15px;
  box-shadow: ${props => props.theme.shadows.small};
  margin-bottom: 2rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 1rem;
  border-radius: 10px;
  background: ${props => props.theme.colors.background};
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.text};
  opacity: 0.8;
  margin-bottom: 0.5rem;
`;

const StatValue = styled.div`
  font-size: 1.2rem;
  font-weight: bold;
  color: ${props => props.color || props.theme.colors.primary};
`;

const RefreshButton = styled(motion.button)`
  background: linear-gradient(135deg, #2e7d32, #4caf50);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 1rem;
  
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

const LiveDashboard = () => {
  const [sensorData, setSensorData] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const cardRefs = [useRef(null), useRef(null), useRef(null)];
  useTilt(cardRefs[0]);
  useTilt(cardRefs[1]);
  useTilt(cardRefs[2]);

  const fetchLatestData = async () => {
    try {
      setIsLoading(true);
      const response = await sensorService.getLatestData();
      
      if (response.status === 'success' && response.data) {
        setSensorData(response.data);
        setIsOnline(true);
        setLastUpdated(new Date().toLocaleTimeString());
      } else {
        setIsOnline(false);
      }
    } catch (error) {
      console.error('Failed to fetch sensor data:', error);
      setIsOnline(false);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await sensorService.getStatistics();
      if (response.status === 'success' && response.data) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchLatestData();
    fetchStatistics();

    // Set up auto-refresh
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchLatestData();
        fetchStatistics();
      }, 5000); // Refresh every 5 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const handleManualRefresh = () => {
    fetchLatestData();
    fetchStatistics();
  };

  const sensorCards = sensorData ? [
    {
      title: 'Temperature',
      value: sensorData.temperature?.toFixed(1) || '--',
      unit: '°C',
      color: '#ff6b35',
      icon: '🌡️'
    },
    {
      title: 'Humidity',
      value: sensorData.humidity?.toFixed(1) || '--',
      unit: '%',
      color: '#2196f3',
      icon: '💧'
    },
    {
      title: 'Soil Moisture',
      value: sensorData.soil_moisture?.toFixed(0) || '--',
      unit: '',
      color: '#8bc34a',
      icon: '🌱'
    }
  ] : [];

  return (
    <DashboardContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <DashboardTitle
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Live IoT Sensor Dashboard
        </DashboardTitle>
        
        <StatusIndicator className={isOnline ? 'online' : 'offline'}>
          <StatusDot className={isOnline ? 'online' : 'offline'} />
          {isOnline ? 'Online' : 'Offline'}
        </StatusIndicator>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <RefreshButton
          onClick={handleManualRefresh}
          disabled={isLoading}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isLoading ? 'Refreshing...' : 'Refresh Now'}
        </RefreshButton>
        
        <RefreshButton
          onClick={() => setAutoRefresh(!autoRefresh)}
          style={{ 
            background: autoRefresh ? 'linear-gradient(135deg, #2e7d32, #4caf50)' : 'linear-gradient(135deg, #757575, #9e9e9e)' 
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Auto-refresh: {autoRefresh ? 'ON' : 'OFF'}
        </RefreshButton>
      </div>

      <AnimatePresence>
        <SensorGrid>
          {sensorCards.map((sensor, index) => (
            <SensorCard
              key={sensor.title}
              ref={cardRefs[index]}
              color={sensor.color}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
              whileHover={{ 
                scale: 1.05, 
                boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
                transition: { duration: 0.3 }
              }}
            >
              <SensorTitle>{sensor.icon} {sensor.title}</SensorTitle>
              <SensorValue color={sensor.color}>
                {sensor.value}
                <SensorUnit>{sensor.unit}</SensorUnit>
              </SensorValue>
              {lastUpdated && (
                <LastUpdated>
                  Last updated: {lastUpdated}
                </LastUpdated>
              )}
            </SensorCard>
          ))}
        </SensorGrid>
      </AnimatePresence>

      {statistics && (
        <StatsContainer
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 style={{ color: '#2e7d32', marginBottom: '1.5rem' }}>📊 Statistics (Last {statistics.sample_count} readings)</h3>
          
          <StatsGrid>
            <StatItem>
              <StatLabel>Temperature Range</StatLabel>
              <StatValue color="#ff6b35">
                {statistics.temperature?.min?.toFixed(1)}° - {statistics.temperature?.max?.toFixed(1)}°C
              </StatValue>
              <StatLabel style={{ marginTop: '0.5rem' }}>
                Avg: {statistics.temperature?.avg?.toFixed(1)}°C
              </StatLabel>
            </StatItem>
            
            <StatItem>
              <StatLabel>Humidity Range</StatLabel>
              <StatValue color="#2196f3">
                {statistics.humidity?.min?.toFixed(1)}% - {statistics.humidity?.max?.toFixed(1)}%
              </StatValue>
              <StatLabel style={{ marginTop: '0.5rem' }}>
                Avg: {statistics.humidity?.avg?.toFixed(1)}%
              </StatLabel>
            </StatItem>
            
            <StatItem>
              <StatLabel>Soil Moisture Range</StatLabel>
              <StatValue color="#8bc34a">
                {statistics.soil_moisture?.min?.toFixed(0)} - {statistics.soil_moisture?.max?.toFixed(0)}
              </StatValue>
              <StatLabel style={{ marginTop: '0.5rem' }}>
                Avg: {statistics.soil_moisture?.avg?.toFixed(0)}
              </StatLabel>
            </StatItem>
          </StatsGrid>
        </StatsContainer>
      )}
    </DashboardContainer>
  );
};

export default LiveDashboard;