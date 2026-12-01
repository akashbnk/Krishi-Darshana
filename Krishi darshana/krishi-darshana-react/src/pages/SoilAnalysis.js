import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import sensorService from '../services/sensorService';

const Container = styled(motion.div)`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 1.1rem;
  margin-bottom: 1rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
`;

const Card = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.large};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.medium};
  border: 1px solid ${props => props.theme.colors.outline};
`;

const CardTitle = styled.h3`
  font-size: 1.3rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const MetricValue = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  color: ${props => props.color || props.theme.colors.primary};
  margin-bottom: 0.5rem;
`;

const MetricLabel = styled.div`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 0.9rem;
  margin-bottom: 1rem;
`;

const Chip = styled.span`
  background: ${props => props.color || props.theme.colors.primary};
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  margin: 0.2rem;
  display: inline-block;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.outline};
  border-radius: 4px;
  overflow: hidden;
  margin: 0.5rem 0;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${props => props.color || props.theme.colors.primary};
  width: ${props => props.value}%;
  transition: width 0.3s ease;
`;

const DetailsList = styled.div`
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid ${props => props.theme.colors.outline};
`;

const DetailItem = styled.div`
  color: ${props => props.theme.colors.textSecondary};
  font-size: 0.9rem;
  margin-bottom: 0.3rem;
`;

const Button = styled(motion.button)`
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: ${props => props.theme.borderRadius.medium};
  font-size: 0.9rem;
  cursor: pointer;
  margin: 0.5rem;
  
  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  flex-direction: column;
  gap: 1rem;
`;

const Spinner = styled(motion.div)`
  width: 60px;
  height: 60px;
  border: 4px solid ${props => props.theme.colors.outline};
  border-top: 4px solid ${props => props.theme.colors.primary};
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorContainer = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  color: #c33;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.medium};
  margin-bottom: 1rem;
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 2rem;
`;

const SummaryCard = styled(Card)`
  text-align: center;
  padding: 1.5rem;
`;

const InfoBox = styled.div`
  background: #e3f2fd;
  border: 1px solid #bbdefb;
  color: #1565c0;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.medium};
  margin-top: 1rem;
  font-size: 0.9rem;
`;

const SoilAnalysis = () => {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchSoilAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await sensorService.getSoilAnalysis();
      
      if (response.status === 'success') {
        setAnalysisData(response.data);
        setLastUpdated(new Date().toLocaleString());
      } else {
        setError(response.message || 'Failed to fetch soil analysis');
      }
    } catch (err) {
      setError('Unable to connect to sensor server. Please check if the server is running.');
      console.error('Soil analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSoilAnalysis();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchSoilAnalysis, 30000);
    return () => clearInterval(interval);
  }, []);

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return '#4caf50';
    if (confidence >= 60) return '#ff9800';
    return '#f44336';
  };

  const getSoilTypeIcon = (soilType) => {
    const icons = {
      'clay': '🏺',
      'sandy': '🏖️',
      'loamy': '🌱',
      'silty': '🪨'
    };
    return icons[soilType] || '🌍';
  };

  const getClimateIcon = (climate) => {
    const icons = {
      'arid': '🏜️',
      'semi_arid': '🌵',
      'temperate': '🌳',
      'humid': '🌿',
      'tropical': '🌴'
    };
    return icons[climate] || '🌍';
  };

  const getPHColor = (ph) => {
    if (ph < 6.0) return '#ff6b6b'; // Acidic - Red
    if (ph > 7.5) return '#4ecdc4'; // Alkaline - Teal
    return '#51cf66'; // Neutral - Green
  };

  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <Spinner />
          <h3>Analyzing soil data...</h3>
        </LoadingContainer>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <ErrorContainer>
          {error}
        </ErrorContainer>
        <Button onClick={fetchSoilAnalysis}>
          🔄 Retry Analysis
        </Button>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          🧪 AI Soil Analysis
        </Title>
        <Subtitle>
          Advanced soil predictions using live sensor data
        </Subtitle>
        {lastUpdated && (
          <p style={{ fontSize: '0.9rem', color: '#666' }}>
            Last updated: {lastUpdated}
          </p>
        )}
        <Button onClick={fetchSoilAnalysis}>
          🔄 Refresh Analysis
        </Button>
      </Header>

      {analysisData && (
        <>
          <Grid>
            {/* Soil Type Analysis */}
            <Card
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <CardTitle>
                {getSoilTypeIcon(analysisData.soil_type.predicted_soil_type)} Soil Type
              </CardTitle>
              
              <Chip color="#2196f3">
                {analysisData.soil_type.predicted_soil_type.toUpperCase()}
              </Chip>
              
              <MetricLabel>
                Confidence: {analysisData.soil_type.confidence}%
              </MetricLabel>
              
              <ProgressBar>
                <ProgressFill 
                  value={analysisData.soil_type.confidence}
                  color={getConfidenceColor(analysisData.soil_type.confidence)}
                />
              </ProgressBar>
              
              <DetailsList>
                <h4>Analysis Details:</h4>
                <DetailItem>• Avg Moisture: {analysisData.soil_type.analysis.avg_moisture}%</DetailItem>
                <DetailItem>• Variability: {analysisData.soil_type.analysis.variability}</DetailItem>
                <DetailItem>• Retention Score: {analysisData.soil_type.analysis.retention_score}</DetailItem>
              </DetailsList>
            </Card>

            {/* Rainfall Estimation */}
            <Card
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <CardTitle>
                {getClimateIcon(analysisData.rainfall_estimation.climate_type)} Rainfall Estimate
              </CardTitle>
              
              <MetricValue>
                {analysisData.rainfall_estimation.estimated_annual_rainfall_mm}mm
              </MetricValue>
              <MetricLabel>Annual Rainfall Prediction</MetricLabel>
              
              <Chip color="#4caf50">
                {analysisData.rainfall_estimation.climate_type.replace('_', ' ').toUpperCase()}
              </Chip>
              
              <DetailsList>
                <h4>Climate Analysis:</h4>
                <DetailItem>• Avg Temperature: {analysisData.rainfall_estimation.analysis.avg_temperature}°C</DetailItem>
                <DetailItem>• Avg Humidity: {analysisData.rainfall_estimation.analysis.avg_humidity}%</DetailItem>
                <DetailItem>• Confidence: {analysisData.rainfall_estimation.confidence}%</DetailItem>
              </DetailsList>
            </Card>

            {/* pH Estimation */}
            <Card
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <CardTitle>
                🧪 Soil pH Level
              </CardTitle>
              
              <MetricValue color={getPHColor(analysisData.ph_estimation.estimated_ph)}>
                {analysisData.ph_estimation.estimated_ph}
              </MetricValue>
              <MetricLabel>pH Level Estimation</MetricLabel>
              
              <Chip color={getPHColor(analysisData.ph_estimation.estimated_ph)}>
                {analysisData.ph_estimation.ph_category.toUpperCase()}
              </Chip>
              
              <DetailsList>
                <h4>pH Analysis:</h4>
                <DetailItem>• Range: {analysisData.ph_estimation.ph_range[0]} - {analysisData.ph_estimation.ph_range[1]}</DetailItem>
                <DetailItem>• Confidence: {analysisData.ph_estimation.confidence}%</DetailItem>
                <DetailItem>• Moisture Factor: {analysisData.ph_estimation.analysis.moisture_factor}</DetailItem>
              </DetailsList>
            </Card>
          </Grid>

          {/* Summary Section */}
          <Card
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <CardTitle>📊 Analysis Summary</CardTitle>
            
            <SummaryGrid>
              <SummaryCard>
                <MetricValue>{analysisData.data_points}</MetricValue>
                <MetricLabel>Data Points Used</MetricLabel>
              </SummaryCard>
              
              <SummaryCard>
                <MetricValue>{analysisData.soil_type.predicted_soil_type}</MetricValue>
                <MetricLabel>Predicted Soil Type</MetricLabel>
              </SummaryCard>
              
              <SummaryCard>
                <MetricValue>{analysisData.rainfall_estimation.estimated_annual_rainfall_mm}mm</MetricValue>
                <MetricLabel>Annual Rainfall</MetricLabel>
              </SummaryCard>
              
              <SummaryCard>
                <MetricValue>{analysisData.ph_estimation.estimated_ph}</MetricValue>
                <MetricLabel>Soil pH Level</MetricLabel>
              </SummaryCard>
            </SummaryGrid>
            
            <InfoBox>
              <strong>Note:</strong> These predictions are based on AI analysis of your current sensor data patterns. 
              For precise measurements, consider professional soil testing for critical agricultural decisions.
            </InfoBox>
          </Card>
        </>
      )}
    </Container>
  );
};

export default SoilAnalysis;