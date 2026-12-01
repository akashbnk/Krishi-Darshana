import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import SensorDataForm from '../components/SensorDataForm';

const PageContainer = styled(motion.div)`
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
`;

const PageTitle = styled(motion.h1)`
  color: #2e7d32;
  text-align: center;
  margin-bottom: 1rem;
  font-size: 2.5rem;
  font-weight: 700;
`;

const PageDescription = styled(motion.p)`
  text-align: center;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2rem;
  font-size: 1.1rem;
  line-height: 1.6;
`;

const InfoCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  border-left: 4px solid #2e7d32;
  box-shadow: ${props => props.theme.shadows.small};
`;

const InfoTitle = styled.h3`
  color: #2e7d32;
  margin-bottom: 0.5rem;
`;

const InfoText = styled.p`
  color: ${props => props.theme.colors.text};
  margin: 0;
  line-height: 1.5;
`;

const SensorDataPage = () => {
  const handleDataSent = (data) => {
    console.log('Data sent successfully:', data);
    // You can add additional logic here, like updating a global state
    // or showing notifications
  };

  return (
    <PageContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <PageTitle
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        Sensor Data Transmission
      </PageTitle>
      
      <PageDescription
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        Send real-time agricultural sensor data to your IoT monitoring system. 
        Input temperature, humidity, and soil moisture readings to track field conditions.
      </PageDescription>

      <InfoCard
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <InfoTitle>📡 Data Transmission</InfoTitle>
        <InfoText>
          This form sends sensor data to your Flask backend server. Make sure your server is running 
          on the configured URL (default: http://localhost:5000) before sending data.
        </InfoText>
      </InfoCard>

      <InfoCard
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        <InfoTitle>🌱 Sensor Parameters</InfoTitle>
        <InfoText>
          <strong>Temperature:</strong> Air temperature in Celsius (-50°C to 60°C)<br/>
          <strong>Humidity:</strong> Relative humidity percentage (0% to 100%)<br/>
          <strong>Soil Moisture:</strong> Soil moisture content percentage (0% to 100%)
        </InfoText>
      </InfoCard>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 0.6 }}
      >
        <SensorDataForm onDataSent={handleDataSent} />
      </motion.div>
    </PageContainer>
  );
};

export default SensorDataPage;