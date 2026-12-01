import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import useTilt from '../hooks/useTilt';
import SensorDataForm from './SensorDataForm';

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

const SensorDataContainer = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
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

const SensorTitle = styled(motion.h3)`
  margin-bottom: 0.5rem;
  color: ${props => props.theme.colors.primary};
`;

const SensorValue = styled(motion.div)`
  font-size: 2rem;
  font-weight: bold;
  color: ${props => props.theme.colors.text};
`;

const ChartContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 15px;
  box-shadow: ${props => props.theme.shadows.small};
  margin-bottom: 2rem;
  position: relative;
  overflow: hidden;
  
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, #2e7d32, #81c784);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.4s ease;
  }
  
  &:hover::after {
    transform: scaleX(1);
  }
`;

const ChartTitle = styled(motion.h3)`
  color: #2e7d32;
  margin-bottom: 1rem;
`;

const ChartContent = styled(motion.div)`
  min-height: 100px;
`;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.2
    }
  }
};

const titleVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 10
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 12
    }
  },
  hover: { 
    scale: 1.05, 
    boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 15
    }
  }
};

const valueVariants = {
  hidden: { opacity: 0, scale: 0 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 120,
      delay: 0.3
    }
  }
};

const pulseAnimation = {
  pulse: {
    scale: [1, 1.02, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      repeatType: "reverse"
    }
  }
};

const Dashboard = () => {
  // State for sensor data
  const [sensorData, setSensorData] = useState([
    { id: 1, name: 'Temperature', value: '28°C', color: '#4caf50' },
    { id: 2, name: 'Humidity', value: '65%', color: '#2196f3' },
    { id: 3, name: 'Soil Moisture', value: '42%', color: '#ff9800' },
    { id: 4, name: 'Rainfall', value: '120mm', color: '#03a9f4' }
  ]);

  // Handle data sent from form
  const handleDataSent = (newData) => {
    setSensorData(prev => [
      { ...prev[0], value: `${newData.temperature}°C` },
      { ...prev[1], value: `${newData.humidity}%` },
      { ...prev[2], value: `${newData.soil}%` },
      prev[3] // Keep rainfall unchanged
    ]);
  };

  const cardRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];
  // Call hooks at top-level for each card ref
  useTilt(cardRefs[0]);
  useTilt(cardRefs[1]);
  useTilt(cardRefs[2]);
  useTilt(cardRefs[3]);

  return (
    <DashboardContainer
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <DashboardTitle
        variants={titleVariants}
      >
        IoT Sensor Dashboard
      </DashboardTitle>
      
      <SensorDataForm onDataSent={handleDataSent} />
      
      <AnimatePresence>
        <SensorDataContainer
          variants={containerVariants}
        >
          {sensorData.map((sensor, index) => (
            <SensorCard
              key={sensor.id}
              ref={cardRefs[index]}
              custom={index}
              variants={cardVariants}
              whileHover="hover"
              initial="hidden"
              animate="visible"
              transition={{
                delay: index * 0.1
              }}
            >
              <SensorTitle>{sensor.name}</SensorTitle>
              <SensorValue
                variants={valueVariants}
                animate="visible"
                style={{ color: sensor.color }}
                initial="hidden"
              >
                <motion.span
                  variants={pulseAnimation}
                  animate="pulse"
                >
                  {sensor.value}
                </motion.span>
              </SensorValue>
            </SensorCard>
          ))}
        </SensorDataContainer>
      </AnimatePresence>

      <ChartContainer
        variants={itemVariants}
        whileHover={{ 
          y: -5, 
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)',
          transition: { duration: 0.3 }
        }}
      >
        <ChartTitle
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          Crop Yield Trends
        </ChartTitle>
        <ChartContent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          <p>This section would contain interactive charts showing crop yield trends over time.</p>
          <p>For a production app, we would integrate a charting library like Chart.js or Recharts.</p>
        </ChartContent>
      </ChartContainer>

      <ChartContainer
        variants={itemVariants}
        whileHover={{ 
          y: -5, 
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)',
          transition: { duration: 0.3 }
        }}
      >
        <ChartTitle
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          Weather Forecast
        </ChartTitle>
        <ChartContent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.5 }}
        >
          <p>This section would display weather forecast data relevant for farming activities.</p>
          <p>For a production app, we would integrate with a weather API.</p>
        </ChartContent>
      </ChartContainer>
    </DashboardContainer>
  );
};

export default Dashboard;