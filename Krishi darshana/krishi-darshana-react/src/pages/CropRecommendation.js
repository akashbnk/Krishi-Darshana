import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import CropRecommendationCard from '../components/CropRecommendationCard';
import CropSuitabilityChart from '../components/CropSuitabilityChart';
import sensorService from '../services/sensorService';

const PageContainer = styled.div`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  color: ${props => props.theme.colors.text};
`;

const PageHeader = styled(motion.div)`
  margin-bottom: 30px;
`;

const Title = styled.h1`
  color: ${props => props.theme.colors.primary};
  margin-bottom: 10px;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.textMuted};
  font-size: 1.1rem;
  margin-bottom: 20px;
`;

const ContentContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Section = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 20px;
  box-shadow: ${props => props.theme.shadows.small};
`;

const SectionTitle = styled.h2`
  color: ${props => props.theme.colors.text};
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 1.4rem;
`;

const InputGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${props => props.theme.colors.outline};
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.3s;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  
  &:focus {
    border-color: ${props => props.theme.colors.primary};
    outline: none;
    box-shadow: 0 0 0 2px rgba(46, 139, 87, 0.25);
  }

  &::placeholder {
    color: ${props => props.theme.colors.textMuted};
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${props => props.theme.colors.outline};
  border-radius: 6px;
  font-size: 1rem;
  background-color: ${props => props.theme.colors.surface};
  transition: border-color 0.3s;
  color: ${props => props.theme.colors.text};
  
  &:focus {
    border-color: ${props => props.theme.colors.primary};
    outline: none;
    box-shadow: 0 0 0 2px rgba(46, 139, 87, 0.25);
  }
`;

const Button = styled(motion.button)`
  background: ${props => props.theme.gradients.primary};
  color: #ffffff;
  border: none;
  border-radius: 6px;
  padding: 12px 24px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
  
  &:hover {
    filter: brightness(1.05);
  }
  @media (max-width: 768px) {
    width: 100%;
  }
`;

const RecommendationsContainer = styled(motion.div)`
  margin-top: 20px;
`;

const LiveDataContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 15px;
  box-shadow: ${props => props.theme.shadows.small};
  margin-bottom: 2rem;
  border-left: 4px solid #2e7d32;
`;

const LiveDataTitle = styled.h3`
  color: #2e7d32;
  margin-bottom: 1.5rem;
  text-align: center;
  font-size: 1.3rem;
`;

const LiveDataGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const LiveDataCard = styled.div`
  background: ${props => props.theme.colors.background};
  padding: 1rem;
  border-radius: 10px;
  text-align: center;
`;

const DataLabel = styled.div`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.text};
  opacity: 0.8;
  margin-bottom: 0.5rem;
`;

const DataValue = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: ${props => props.color || props.theme.colors.primary};
`;

const LastUpdated = styled.div`
  text-align: center;
  font-size: 0.8rem;
  color: ${props => props.theme.colors.text};
  opacity: 0.7;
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
  width: 100%;
  
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

const CropRecommendation = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [liveData, setLiveData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Generate chart data from recommendations
  const chartData = recommendations.map(rec => ({
    crop: rec.crop,
    percentage: rec.confidence,
    color: rec.borderColor
  }));

  const [formData, setFormData] = useState({
    soilType: 'loamy',
    ph: '6.5',
    rainfall: '800',
    temperature: '',
    humidity: '',
    region: 'temperate'
  });

  // Fetch live sensor data
  const fetchLiveData = async () => {
    try {
      setIsLoading(true);
      const response = await sensorService.getLatestData();
      
      if (response.status === 'success' && response.data) {
        setLiveData(response.data);
        
        // Auto-fill form with live sensor data
        setFormData(prev => ({
          ...prev,
          temperature: response.data.temperature?.toFixed(1) || '',
          humidity: response.data.humidity?.toFixed(1) || ''
        }));
        
        setLastUpdated(new Date().toLocaleTimeString());
        
        // Generate recommendations based on live data
        // eslint-disable-next-line react-hooks/exhaustive-deps
        generateRecommendations(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch live data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // ML-based crop recommendation algorithm
  const generateRecommendations = (sensorData) => {
    const { temperature, humidity, soil_moisture } = sensorData;
    
    // Crop suitability database with optimal conditions
    const cropDatabase = [
      {
        crop: 'Rice',
        tempRange: [20, 35],
        humidityRange: [60, 90],
        soilMoistureRange: [70, 90],
        expectedYield: 4.2,
        season: 'Kharif'
      },
      {
        crop: 'Wheat',
        tempRange: [15, 25],
        humidityRange: [40, 70],
        soilMoistureRange: [50, 70],
        expectedYield: 3.8,
        season: 'Rabi'
      },
      {
        crop: 'Corn',
        tempRange: [18, 32],
        humidityRange: [50, 80],
        soilMoistureRange: [60, 80],
        expectedYield: 5.2,
        season: 'Kharif'
      },
      {
        crop: 'Soybean',
        tempRange: [20, 30],
        humidityRange: [60, 85],
        soilMoistureRange: [65, 85],
        expectedYield: 2.8,
        season: 'Kharif'
      },
      {
        crop: 'Cotton',
        tempRange: [21, 35],
        humidityRange: [50, 80],
        soilMoistureRange: [55, 75],
        expectedYield: 1.8,
        season: 'Kharif'
      },
      {
        crop: 'Barley',
        tempRange: [12, 22],
        humidityRange: [40, 65],
        soilMoistureRange: [45, 65],
        expectedYield: 3.2,
        season: 'Rabi'
      }
    ];

    // Convert soil moisture from analog reading to percentage
    const soilMoisturePercent = ((4095 - soil_moisture) / 4095) * 100;

    // Calculate suitability scores
    const scoredCrops = cropDatabase.map(crop => {
      // Temperature score (0-100)
      const tempScore = calculateScore(temperature, crop.tempRange);
      
      // Humidity score (0-100)
      const humidityScore = calculateScore(humidity, crop.humidityRange);
      
      // Soil moisture score (0-100)
      const soilScore = calculateScore(soilMoisturePercent, crop.soilMoistureRange);
      
      // Overall confidence (weighted average)
      const confidence = Math.round((tempScore * 0.4 + humidityScore * 0.3 + soilScore * 0.3));
      
      // Adjust yield based on conditions
      const yieldFactor = confidence / 100;
      const adjustedYield = (crop.expectedYield * yieldFactor).toFixed(1);
      
      return {
        crop: crop.crop,
        confidence: Math.max(confidence, 10), // Minimum 10% confidence
        expectedYield: adjustedYield,
        season: crop.season,
        borderColor: confidence >= 80 ? '#4caf50' : confidence >= 60 ? '#8bc34a' : confidence >= 40 ? '#ffeb3b' : '#ff9800'
      };
    });

    // Sort by confidence and take top 5
    const topRecommendations = scoredCrops
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);

    setRecommendations(topRecommendations);
  };

  // Helper function to calculate suitability score
  const calculateScore = (value, range) => {
    const [min, max] = range;
    const optimal = (min + max) / 2;
    const tolerance = (max - min) / 2;
    
    if (value >= min && value <= max) {
      // Within optimal range
      const distance = Math.abs(value - optimal);
      return Math.max(100 - (distance / tolerance) * 30, 70);
    } else {
      // Outside optimal range
      const distance = value < min ? min - value : value - max;
      return Math.max(70 - distance * 2, 0);
    }
  };

  // Auto-refresh live data
  useEffect(() => {
    fetchLiveData();
    
    const interval = setInterval(fetchLiveData, 10000); // Update every 10 seconds
    
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (liveData) {
      // Use live sensor data for recommendations
      generateRecommendations(liveData);
    } else {
      // Fallback to manual data if no live data available
      const manualData = {
        temperature: parseFloat(formData.temperature) || 25,
        humidity: parseFloat(formData.humidity) || 65,
        soil_moisture: 3000 // Default soil moisture reading
      };
      generateRecommendations(manualData);
    }
  };

  // Animation variants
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

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  return (
    <PageContainer>
      <PageHeader
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Title>🌱 Live IoT-Based Crop Recommendations</Title>
        <Subtitle>
          AI-powered crop recommendations using real-time sensor data from your field.
        </Subtitle>
        
        {liveData && (
          <LiveDataContainer
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <LiveDataTitle>📡 Current Field Conditions</LiveDataTitle>
            <LiveDataGrid>
              <LiveDataCard>
                <DataLabel>🌡️ Temperature</DataLabel>
                <DataValue color="#ff6b35">{liveData.temperature?.toFixed(1)}°C</DataValue>
              </LiveDataCard>
              <LiveDataCard>
                <DataLabel>💧 Humidity</DataLabel>
                <DataValue color="#2196f3">{liveData.humidity?.toFixed(1)}%</DataValue>
              </LiveDataCard>
              <LiveDataCard>
                <DataLabel>🌱 Soil Moisture</DataLabel>
                <DataValue color="#8bc34a">{((4095 - liveData.soil_moisture) / 4095 * 100).toFixed(1)}%</DataValue>
              </LiveDataCard>
            </LiveDataGrid>
            {lastUpdated && (
              <LastUpdated>Last updated: {lastUpdated}</LastUpdated>
            )}
          </LiveDataContainer>
        )}
      </PageHeader>

      <ContentContainer>
        <Section
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle>Input Your Farm Data</SectionTitle>
          <form onSubmit={handleSubmit}>
            <InputGroup>
              <Label htmlFor="soilType">Soil Type</Label>
              <Select
                id="soilType"
                name="soilType"
                value={formData.soilType}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Soil Type</option>
                <option value="clay">Clay</option>
                <option value="loamy">Loamy</option>
                <option value="sandy">Sandy</option>
                <option value="silty">Silty</option>
                <option value="peaty">Peaty</option>
                <option value="chalky">Chalky</option>
              </Select>
            </InputGroup>

            <InputGroup>
              <Label htmlFor="ph">Soil pH</Label>
              <Input
                type="number"
                id="ph"
                name="ph"
                min="0"
                max="14"
                step="0.1"
                placeholder="Enter soil pH (0-14)"
                value={formData.ph}
                onChange={handleInputChange}
                required
              />
            </InputGroup>

            <InputGroup>
              <Label htmlFor="rainfall">Annual Rainfall (mm)</Label>
              <Input
                type="number"
                id="rainfall"
                name="rainfall"
                min="0"
                placeholder="Enter annual rainfall in mm"
                value={formData.rainfall}
                onChange={handleInputChange}
                required
              />
            </InputGroup>

            <RefreshButton
              type="button"
              onClick={fetchLiveData}
              disabled={isLoading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? '🔄 Updating...' : '📡 Refresh Live Data'}
            </RefreshButton>

            <InputGroup>
              <Label htmlFor="temperature">Temperature (°C) {liveData && '📡 Live'}</Label>
              <Input
                type="number"
                id="temperature"
                name="temperature"
                step="0.1"
                placeholder="Enter average temperature in °C"
                value={formData.temperature}
                onChange={handleInputChange}
                required
              />
            </InputGroup>

            <InputGroup>
              <Label htmlFor="humidity">Humidity (%) {liveData && '📡 Live'}</Label>
              <Input
                type="number"
                id="humidity"
                name="humidity"
                min="0"
                max="100"
                step="0.1"
                placeholder="Enter average humidity in %"
                value={formData.humidity}
                onChange={handleInputChange}
                required
              />
            </InputGroup>

            <InputGroup>
              <Label htmlFor="region">Region</Label>
              <Input
                type="text"
                id="region"
                name="region"
                placeholder="Enter your region/district"
                value={formData.region}
                onChange={handleInputChange}
                required
              />
            </InputGroup>

            <Button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Recommendations
            </Button>
          </form>
        </Section>

        <Section
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle>Recommended Crops</SectionTitle>
          <RecommendationsContainer
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {recommendations.map((rec, index) => (
              <motion.div key={index} variants={itemVariants}>
                <CropRecommendationCard
                  crop={rec.crop}
                  confidence={rec.confidence}
                  expectedYield={rec.expectedYield}
                  borderColor={rec.borderColor}
                />
              </motion.div>
            ))}
          </RecommendationsContainer>
          
          <CropSuitabilityChart data={chartData} />
        </Section>
      </ContentContainer>
    </PageContainer>
  );
};

export default CropRecommendation;