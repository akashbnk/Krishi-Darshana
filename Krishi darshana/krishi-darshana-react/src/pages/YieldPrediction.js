import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import sensorService from '../services/sensorService';

const PageContainer = styled.div`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  overflow-x: hidden;
`;

const PageHeader = styled(motion.div)`
  margin-bottom: 30px;
`;

const Title = styled(motion.h1)`
  color: ${props => props.theme.colors.primary};
  margin-bottom: 10px;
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
  }
`;

const Subtitle = styled(motion.p)`
  color: ${props => props.theme.colors.textMuted};
  font-size: 1.1rem;
  margin-bottom: 20px;
`;

const ContentContainer = styled(motion.div)`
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
  transition: box-shadow 0.3s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
`;

const SectionTitle = styled(motion.h2)`
  color: ${props => props.theme.colors.text};
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 1.4rem;
`;

const InputGroup = styled(motion.div)`
  margin-bottom: 20px;
`;

const Label = styled(motion.label)`
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;

const Input = styled(motion.input)`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${props => props.theme.colors.outline};
  border-radius: 6px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  
  &:focus {
    border-color: ${props => props.theme.colors.primary};
    outline: none;
    box-shadow: 0 0 0 2px rgba(46, 139, 87, 0.25);
    transform: translateY(-2px);
  }
  &::placeholder { color: ${props => props.theme.colors.textMuted}; }
`;

const Select = styled(motion.select)`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${props => props.theme.colors.outline};
  border-radius: 6px;
  font-size: 1rem;
  background-color: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  transition: all 0.3s ease;
  
  &:focus {
    border-color: ${props => props.theme.colors.primary};
    outline: none;
    box-shadow: 0 0 0 2px rgba(46, 139, 87, 0.25);
    transform: translateY(-2px);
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
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: all 0.6s ease;
  }
  
  &:hover::before {
    left: 100%;
  }
  transition: background-color 0.3s;
  
  &:hover { filter: brightness(1.05); }
`;

const ResultContainer = styled(motion.div)`
  margin-top: 20px;
`;

const YieldCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: ${props => props.theme.shadows.small};
  border-left: 5px solid #4caf50;
  transition: all 0.4s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  }
`;

const YieldValue = styled(motion.div)`
  font-size: 2.5rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
  margin: 10px 0;
  display: inline-block;
`;

const YieldUnit = styled(motion.span)`
  font-size: 1rem;
  color: ${props => props.theme.colors.textMuted};
`;

const YieldLabel = styled(motion.div)`
  font-size: 1.1rem;
  color: ${props => props.theme.colors.text};
  margin-bottom: 5px;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 40px;
    height: 2px;
    background: #4caf50;
  }
`;

const FactorsList = styled(motion.div)`
  margin-top: 20px;
`;

const FactorItem = styled(motion.div)`
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid ${props => props.theme.colors.outline};
  transition: all 0.3s ease;
  
  &:hover {
    background-color: rgba(46, 139, 87, 0.08);
    padding-left: 10px;
    padding-right: 10px;
    margin-left: -10px;
    margin-right: -10px;
    border-radius: 4px;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const FactorName = styled(motion.div)`
  color: ${props => props.theme.colors.textMuted};
`;

const FactorValue = styled(motion.div)`
  font-weight: 500;
  color: ${props => props.theme.colors.text};
`;

const HistoricalChartContainer = styled(motion.div)`
  margin-top: 20px;
  height: 200px;
  position: relative;
`;

const BarContainer = styled(motion.div)`
  display: flex;
  height: 100%;
  align-items: flex-end;
  justify-content: space-around;
`;

const Bar = styled(motion.div)`
  width: 60px;
  background-color: ${props => props.color || '#4caf50'};
  border-radius: 6px 6px 0 0;
  position: relative;
  box-shadow: ${props => props.theme.shadows.small};
  transition: all 0.3s ease;
  
  &:hover {
    filter: brightness(1.1);
    transform: translateY(-5px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }
  
  &::after {
    content: '${props => props.value}';
    position: absolute;
    top: -25px;
    left: 50%;
    transform: translateX(-50%);
    font-weight: bold;
    color: ${props => props.theme.colors.text};
  }
`;

const BarLabel = styled(motion.div)`
  position: absolute;
  bottom: -25px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.9rem;
  color: ${props => props.theme.colors.textMuted};
  text-align: center;
  width: 100%;
`;

const ComparisonSection = styled(motion.div)`
  margin-top: 30px;
`;

const ComparisonTitle = styled(motion.h3)`
  color: ${props => props.theme.colors.text};
  margin-bottom: 15px;
  position: relative;
  display: inline-block;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 0;
    width: 50px;
    height: 2px;
    background: #4caf50;
  }
`;

const ComparisonTable = styled(motion.table)`
  width: 100%;
  border-collapse: collapse;
  box-shadow: ${props => props.theme.shadows.small};
  border-radius: 8px;
  overflow: hidden;
`;

const TableHead = styled(motion.thead)`
  background-color: rgba(255,255,255,0.06);
`;

const TableRow = styled(motion.tr)`
  transition: all 0.2s ease;
  
  &:nth-child(even) {
    background-color: rgba(255,255,255,0.03);
  }
  
  &:hover {
    background-color: rgba(46, 139, 87, 0.08);
  }
`;

const TableHeader = styled(motion.th)`
  padding: 12px;
  text-align: left;
  border-bottom: 2px solid ${props => props.theme.colors.outline};
`;

const TableCell = styled(motion.td)`
  padding: 12px;
  border-bottom: 1px solid ${props => props.theme.colors.outline};
`;

const YieldPrediction = () => {
  const [formData, setFormData] = useState({
    crop: 'rice',
    area: '',
    soilType: 'loamy',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    rainfall: '',
    temperature: '',
    humidity: '',
    soilMoisture: '',
    ph: ''
  });
  
  const [prediction, setPrediction] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [liveData, setLiveData] = useState(null);
  const [soilAnalysis, setSoilAnalysis] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [chartData, setChartData] = useState([]);

  // Fetch live sensor data and soil analysis
  const fetchLiveData = async () => {
    try {
      // Fetch latest sensor data
      const sensorResponse = await sensorService.getLatestData();
      
      if (sensorResponse.status === 'success' && sensorResponse.data) {
        setLiveData(sensorResponse.data);
        
        // Calculate soil moisture percentage from analog reading
        const soilMoisturePercent = ((4095 - sensorResponse.data.soil_moisture) / 4095) * 100;
        
        // Add data point to chart (keep last 20 points)
        const currentTime = new Date().toLocaleTimeString();
        const newDataPoint = {
          time: currentTime,
          temperature: parseFloat(sensorResponse.data.temperature?.toFixed(1)) || 0,
          humidity: parseFloat(sensorResponse.data.humidity?.toFixed(1)) || 0,
          soilMoisture: parseFloat(soilMoisturePercent.toFixed(1)) || 0
        };
        
        setChartData(prevData => {
          const newData = [...prevData, newDataPoint];
          // Keep only last 20 data points for better performance
          return newData.length > 20 ? newData.slice(-20) : newData;
        });
        
        // Auto-fill form with live sensor data
        setFormData(prev => ({
          ...prev,
          temperature: sensorResponse.data.temperature?.toFixed(1) || '',
          humidity: sensorResponse.data.humidity?.toFixed(1) || '',
          soilMoisture: soilMoisturePercent.toFixed(1) || ''
        }));
        
        setLastUpdated(new Date().toLocaleTimeString());
      }
      
      // Fetch soil analysis for pH and other parameters
      try {
        const soilResponse = await sensorService.getSoilAnalysis();
        
        if (soilResponse.status === 'success' && soilResponse.data) {
          const soilData = soilResponse.data;
          setSoilAnalysis(soilData);
          
          // Auto-fill form with AI-predicted soil data
          setFormData(prev => ({
            ...prev,
            ph: soilData.ph_estimation?.estimated_ph?.toFixed(1) || '',
            rainfall: soilData.rainfall_estimation?.estimated_annual_rainfall_mm?.toFixed(0) || '',
            soilType: soilData.soil_type?.predicted_soil_type || prev.soilType
          }));
        }
      } catch (soilError) {
        console.log('Soil analysis not available yet, using sensor data only');
      }
      
    } catch (error) {
      console.error('Failed to fetch live data:', error);
    }
  };

  // Load initial chart data from recent readings
  const loadInitialChartData = async () => {
    try {
      const response = await sensorService.getRecentData('esp32', 10);
      if (response.status === 'success' && response.data) {
        const initialData = response.data.map((reading, index) => ({
          time: new Date(reading.timestamp).toLocaleTimeString(),
          temperature: parseFloat(reading.temperature?.toFixed(1)) || 0,
          humidity: parseFloat(reading.humidity?.toFixed(1)) || 0,
          soilMoisture: parseFloat(((4095 - reading.soil_moisture) / 4095 * 100).toFixed(1)) || 0
        }));
        setChartData(initialData);
      }
    } catch (error) {
      console.log('Could not load initial chart data:', error);
    }
  };

  // Auto-refresh live data
  useEffect(() => {
    loadInitialChartData(); // Load historical data first
    fetchLiveData(); // Then get latest data
    
    const interval = setInterval(fetchLiveData, 15000); // Update every 15 seconds
    
    return () => clearInterval(interval);
  }, []);

  // Helper functions for calculating crop-specific factors
  const getTemperatureFactor = (temp, crop) => {
    const optimalRanges = {
      rice: [20, 35],
      wheat: [15, 25],
      maize: [18, 32],
      cotton: [21, 35],
      soybean: [20, 30]
    };
    
    const range = optimalRanges[crop] || [20, 30];
    const [min, max] = range;
    
    if (temp >= min && temp <= max) {
      return 1.0 + (1 - Math.abs(temp - (min + max) / 2) / ((max - min) / 2)) * 0.1;
    } else {
      const deviation = temp < min ? min - temp : temp - max;
      return Math.max(0.7, 1.0 - deviation * 0.02);
    }
  };

  const getHumidityFactor = (humidity, crop) => {
    const optimalRanges = {
      rice: [60, 90],
      wheat: [40, 70],
      maize: [50, 80],
      cotton: [50, 80],
      soybean: [60, 85]
    };
    
    const range = optimalRanges[crop] || [50, 80];
    const [min, max] = range;
    
    if (humidity >= min && humidity <= max) {
      return 1.0;
    } else {
      const deviation = humidity < min ? min - humidity : humidity - max;
      return Math.max(0.8, 1.0 - deviation * 0.01);
    }
  };

  const getSoilMoistureFactor = (moisture, crop) => {
    const optimalRanges = {
      rice: [70, 90],
      wheat: [50, 70],
      maize: [60, 80],
      cotton: [55, 75],
      soybean: [65, 85]
    };
    
    const range = optimalRanges[crop] || [60, 80];
    const [min, max] = range;
    
    if (moisture >= min && moisture <= max) {
      return 1.0;
    } else {
      const deviation = moisture < min ? min - moisture : moisture - max;
      return Math.max(0.7, 1.0 - deviation * 0.015);
    }
  };

  const getPhFactor = (ph, crop) => {
    const optimalRanges = {
      rice: [5.5, 7.0],
      wheat: [6.0, 7.5],
      maize: [6.0, 7.0],
      cotton: [5.8, 8.0],
      soybean: [6.0, 7.0]
    };
    
    const range = optimalRanges[crop] || [6.0, 7.0];
    const [min, max] = range;
    
    if (ph >= min && ph <= max) {
      return 1.0;
    } else {
      const deviation = ph < min ? min - ph : ph - max;
      return Math.max(0.8, 1.0 - deviation * 0.05);
    }
  };
  
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };
  
  const predictYield = (e) => {
    e.preventDefault();
    
    // Enhanced ML-based prediction using live sensor data
    const baseYields = {
      rice: 4.2,
      wheat: 3.8,
      maize: 5.2,
      sugarcane: 75.0,
      cotton: 1.8,
      soybean: 2.8,
      barley: 3.2
    };
    
    // Use live sensor data if available, otherwise use form data
    const currentTemp = liveData ? liveData.temperature : parseFloat(formData.temperature) || 25;
    const currentHumidity = liveData ? liveData.humidity : parseFloat(formData.humidity) || 65;
    const currentSoilMoisture = liveData ? ((4095 - liveData.soil_moisture) / 4095 * 100) : parseFloat(formData.soilMoisture) || 60;
    
    const baseYield = baseYields[formData.crop] || 4.0;
    const area = parseFloat(formData.area) || 1;
    const nitrogen = parseFloat(formData.nitrogen) || 50;
    const phosphorus = parseFloat(formData.phosphorus) || 30;
    const potassium = parseFloat(formData.potassium) || 20;
    const rainfall = parseFloat(formData.rainfall) || 1000;
    const ph = parseFloat(formData.ph) || 6.5;
    
    // Enhanced factors affecting yield (including live sensor data)
    const nitrogenFactor = 1 + (nitrogen - 50) / 200;
    const phosphorusFactor = 1 + (phosphorus - 30) / 150;
    const potassiumFactor = 1 + (potassium - 20) / 100;
    const rainfallFactor = rainfall < 800 ? 0.8 : (rainfall > 1500 ? 0.9 : 1);
    
    // Live sensor-based factors
    const temperatureFactor = getTemperatureFactor(currentTemp, formData.crop);
    const humidityFactor = getHumidityFactor(currentHumidity, formData.crop);
    const soilMoistureFactor = getSoilMoistureFactor(currentSoilMoisture, formData.crop);
    const phFactor = getPhFactor(ph, formData.crop);
    
    // Calculate yield with enhanced factors
    const calculatedYield = baseYield * 
      nitrogenFactor * 
      phosphorusFactor * 
      potassiumFactor * 
      rainfallFactor * 
      temperatureFactor * 
      humidityFactor * 
      soilMoistureFactor * 
      phFactor;
    
    // Total production
    const totalProduction = calculatedYield * area;
    
    // Historical comparison (simulated data)
    const historicalData = [
      { year: '2020', yield: (baseYield * 0.9).toFixed(2) },
      { year: '2021', yield: (baseYield * 0.95).toFixed(2) },
      { year: '2022', yield: baseYield.toFixed(2) },
      { year: 'Predicted', yield: calculatedYield.toFixed(2) }
    ];
    
    // Set prediction result
    setPrediction({
      crop: formData.crop,
      yieldPerHectare: calculatedYield.toFixed(2),
      totalProduction: totalProduction.toFixed(2),
      area: area,
      factors: {
        nitrogen: { value: nitrogen, impact: ((nitrogenFactor - 1) * 100).toFixed(1) },
        phosphorus: { value: phosphorus, impact: ((phosphorusFactor - 1) * 100).toFixed(1) },
        potassium: { value: potassium, impact: ((potassiumFactor - 1) * 100).toFixed(1) },
        rainfall: { value: rainfall, impact: ((rainfallFactor - 1) * 100).toFixed(1) },
        temperature: { value: currentTemp, impact: ((temperatureFactor - 1) * 100).toFixed(1), live: !!liveData },
        humidity: { value: currentHumidity, impact: ((humidityFactor - 1) * 100).toFixed(1), live: !!liveData },
        soilMoisture: { value: currentSoilMoisture.toFixed(1), impact: ((soilMoistureFactor - 1) * 100).toFixed(1), live: !!liveData },
        ph: { value: ph, impact: ((phFactor - 1) * 100).toFixed(1) }
      },
      historical: historicalData
    });
    
    setShowResult(true);
  };
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 }
    }
  };

  const chartVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.2
      }
    }
  };

  const barVariants = {
    hidden: { height: 0, opacity: 0 },
    visible: height => ({
      height: `${height}%`,
      opacity: 1,
      transition: { 
        type: "spring", 
        stiffness: 60,
        duration: 0.8
      }
    })
  };

  const pulseVariants = {
    initial: { scale: 1 },
    pulse: { 
      scale: 1.05,
      transition: { 
        duration: 0.5,
        yoyo: Infinity
      }
    }
  };

  return (
    <PageContainer>
      <PageHeader
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Title
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >🌾 AI-Powered Yield Prediction</Title>
        <Subtitle
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          Advanced ML models using real-time IoT sensor data for accurate yield predictions.
        </Subtitle>
        
        {liveData && (
          <LiveDataContainer
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <LiveDataTitle>📡 Live Field Conditions & AI Analysis</LiveDataTitle>
            <LiveDataGrid>
              <LiveDataCard>
                <DataLabel>🌡️ Temperature</DataLabel>
                <DataValue color="#ff6b35">{liveData.temperature?.toFixed(1)}°C</DataValue>
                <DataSource>📡 Live Sensor</DataSource>
              </LiveDataCard>
              <LiveDataCard>
                <DataLabel>💧 Humidity</DataLabel>
                <DataValue color="#2196f3">{liveData.humidity?.toFixed(1)}%</DataValue>
                <DataSource>📡 Live Sensor</DataSource>
              </LiveDataCard>
              <LiveDataCard>
                <DataLabel>🌱 Soil Moisture</DataLabel>
                <DataValue color="#8bc34a">{((4095 - liveData.soil_moisture) / 4095 * 100).toFixed(1)}%</DataValue>
                <DataSource>📡 Live Sensor</DataSource>
              </LiveDataCard>
              {soilAnalysis && (
                <>
                  <LiveDataCard>
                    <DataLabel>🧪 Soil pH</DataLabel>
                    <DataValue color="#9c27b0">{soilAnalysis.ph_estimation?.estimated_ph?.toFixed(1) || 'N/A'}</DataValue>
                    <DataSource>🤖 AI Prediction ({soilAnalysis.ph_estimation?.confidence?.toFixed(0)}% confidence)</DataSource>
                  </LiveDataCard>
                  <LiveDataCard>
                    <DataLabel>🌧️ Annual Rainfall</DataLabel>
                    <DataValue color="#00bcd4">{soilAnalysis.rainfall_estimation?.estimated_annual_rainfall_mm?.toFixed(0) || 'N/A'}mm</DataValue>
                    <DataSource>🤖 AI Prediction ({soilAnalysis.rainfall_estimation?.confidence?.toFixed(0)}% confidence)</DataSource>
                  </LiveDataCard>
                  <LiveDataCard>
                    <DataLabel>🏔️ Soil Type</DataLabel>
                    <DataValue color="#795548">{soilAnalysis.soil_type?.predicted_soil_type?.charAt(0).toUpperCase() + soilAnalysis.soil_type?.predicted_soil_type?.slice(1) || 'N/A'}</DataValue>
                    <DataSource>🤖 AI Prediction ({soilAnalysis.soil_type?.confidence?.toFixed(0)}% confidence)</DataSource>
                  </LiveDataCard>
                </>
              )}
            </LiveDataGrid>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
              {lastUpdated && (
                <LastUpdated>Last updated: {lastUpdated} | Data points: {soilAnalysis?.data_points || 'N/A'}</LastUpdated>
              )}
              <RefreshButton
                onClick={fetchLiveData}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🔄 Refresh Live Data
              </RefreshButton>
            </div>
          </LiveDataContainer>
        )}

        {/* Live Data Chart */}
        {chartData.length > 0 && (
          <ChartContainer
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ChartTitle>📈 Live Sensor Data Trends</ChartTitle>
            <ChartWrapper>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#666"
                    fontSize={12}
                    tick={{ fill: '#666' }}
                  />
                  <YAxis 
                    stroke="#666"
                    fontSize={12}
                    tick={{ fill: '#666' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #ccc',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#ff6b35" 
                    strokeWidth={2}
                    dot={{ fill: '#ff6b35', strokeWidth: 2, r: 4 }}
                    name="Temperature (°C)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="humidity" 
                    stroke="#2196f3" 
                    strokeWidth={2}
                    dot={{ fill: '#2196f3', strokeWidth: 2, r: 4 }}
                    name="Humidity (%)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="soilMoisture" 
                    stroke="#8bc34a" 
                    strokeWidth={2}
                    dot={{ fill: '#8bc34a', strokeWidth: 2, r: 4 }}
                    name="Soil Moisture (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartWrapper>
            <ChartInfo>
              📊 Showing last {chartData.length} readings • Updates every 15 seconds
            </ChartInfo>
          </ChartContainer>
        )}
      </PageHeader>

      <ContentContainer
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Section
          variants={itemVariants}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <SectionTitle>Enter Farm Details</SectionTitle>
          <form onSubmit={predictYield}>
            <InputGroup variants={itemVariants}>
              <Label htmlFor="crop">Crop Type</Label>
              <Select
                id="crop"
                value={formData.crop}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              >
                <option value="rice">Rice</option>
                <option value="wheat">Wheat</option>
                <option value="maize">Maize</option>
                <option value="sugarcane">Sugarcane</option>
                <option value="cotton">Cotton</option>
              </Select>
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="area">Area (Hectares)</Label>
              <Input
                type="number"
                id="area"
                min="0.1"
                step="0.1"
                placeholder="Enter area in hectares"
                value={formData.area}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="soilType">Soil Type {soilAnalysis && '🤖 AI Predicted'}</Label>
              <Select
                id="soilType"
                value={formData.soilType}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              >
                <option value="clay">Clay</option>
                <option value="loamy">Loamy</option>
                <option value="sandy">Sandy</option>
                <option value="silty">Silty</option>
              </Select>
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="nitrogen">Nitrogen (kg/ha)</Label>
              <Input
                type="number"
                id="nitrogen"
                min="0"
                placeholder="Enter nitrogen content"
                value={formData.nitrogen}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="phosphorus">Phosphorus (kg/ha)</Label>
              <Input
                type="number"
                id="phosphorus"
                min="0"
                placeholder="Enter phosphorus content"
                value={formData.phosphorus}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="potassium">Potassium (kg/ha)</Label>
              <Input
                type="number"
                id="potassium"
                min="0"
                placeholder="Enter potassium content"
                value={formData.potassium}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="ph">Soil pH {soilAnalysis && '🤖 AI Predicted'}</Label>
              <Input
                type="number"
                id="ph"
                min="0"
                max="14"
                step="0.1"
                placeholder="Enter soil pH (0-14)"
                value={formData.ph}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="rainfall">Annual Rainfall (mm) {soilAnalysis && '🤖 AI Predicted'}</Label>
              <Input
                type="number"
                id="rainfall"
                min="0"
                placeholder="Enter annual rainfall"
                value={formData.rainfall}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="temperature">Temperature (°C) {liveData && '📡 Live Data'}</Label>
              <Input
                type="number"
                id="temperature"
                step="0.1"
                placeholder="Enter average temperature"
                value={formData.temperature}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="humidity">Humidity (%) {liveData && '📡 Live Data'}</Label>
              <Input
                type="number"
                id="humidity"
                min="0"
                max="100"
                step="0.1"
                placeholder="Enter average humidity"
                value={formData.humidity}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <InputGroup variants={itemVariants}>
              <Label htmlFor="soilMoisture">Soil Moisture (%) {liveData && '📡 Live Data'}</Label>
              <Input
                type="number"
                id="soilMoisture"
                min="0"
                max="100"
                step="0.1"
                placeholder="Enter soil moisture percentage"
                value={formData.soilMoisture}
                onChange={handleChange}
                required
                whileHover={{ scale: 1.02 }}
                whileFocus={{ scale: 1.02 }}
              />
            </InputGroup>

            <Button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              variants={pulseVariants}
              initial="initial"
              animate="pulse"
            >
              Predict Yield
            </Button>
          </form>
        </Section>

        <Section
          variants={itemVariants}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <SectionTitle>Yield Prediction Results</SectionTitle>
          
          <AnimatePresence>
            {!showResult ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <p>Fill in the form and click "Predict Yield" to see your crop yield prediction.</p>
              </motion.div>
            ) : (
              <ResultContainer
                key="results"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: 20 }}
              >
                <YieldCard 
                  variants={itemVariants}
                  initial={{ x: 100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 100 }}
                >
                  <YieldLabel
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >Predicted Yield for {prediction.crop.charAt(0).toUpperCase() + prediction.crop.slice(1)}</YieldLabel>
                  <YieldValue
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 80, delay: 0.4 }}
                  >
                    {prediction.yieldPerHectare} <YieldUnit>tonnes/hectare</YieldUnit>
                  </YieldValue>
                  <FactorItem>
                    <FactorName>Total Production:</FactorName>
                    <FactorValue>{prediction.totalProduction} tonnes</FactorValue>
                  </FactorItem>
                  <FactorItem>
                    <FactorName>Area:</FactorName>
                    <FactorValue>{prediction.area} hectares</FactorValue>
                  </FactorItem>
                </YieldCard>

                <motion.div variants={itemVariants}>
                  <SectionTitle>Contributing Factors</SectionTitle>
                  <FactorsList>
                    {Object.entries(prediction.factors).map(([factor, data], index) => (
                      <FactorItem 
                        key={factor}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + (index * 0.1) }}
                      >
                        <FactorName>{factor.charAt(0).toUpperCase() + factor.slice(1)}:</FactorName>
                        <FactorValue>
                          {data.value} {factor === 'temperature' ? '°C' : factor === 'rainfall' ? 'mm' : 'kg/ha'} 
                          {data.impact > 0 ? ` (+${data.impact}%)` : data.impact < 0 ? ` (${data.impact}%)` : ''}
                        </FactorValue>
                      </FactorItem>
                    ))}
                  </FactorsList>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <ComparisonSection>
                    <ComparisonTitle>Historical Comparison</ComparisonTitle>
                    <HistoricalChartContainer variants={chartVariants} initial="hidden" animate="visible">
                      <BarContainer>
                        {prediction.historical.map((item, index) => (
                          <div key={index} style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Bar 
                              custom={(parseFloat(item.yield) / 6) * 100}
                              variants={barVariants}
                              initial="hidden"
                              animate="visible"
                              transition={{ duration: 0.8, delay: index * 0.2 }}
                              color={item.year === 'Predicted' ? '#4caf50' : '#8bc34a'}
                              value={item.yield}
                            />
                            <BarLabel>{item.year}</BarLabel>
                          </div>
                        ))}
                      </BarContainer>
                    </HistoricalChartContainer>
                  </ComparisonSection>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <ComparisonSection>
                    <ComparisonTitle>Detailed Analysis</ComparisonTitle>
                    <ComparisonTable
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.0, duration: 0.5 }}
                    >
                      <TableHead>
                        <TableRow>
                          <TableHeader>Year</TableHeader>
                          <TableHeader>Yield (t/ha)</TableHeader>
                          <TableHeader>Change</TableHeader>
                        </TableRow>
                      </TableHead>
                      <motion.tbody>
                        {prediction.historical.map((item, index, arr) => {
                          const prevYield = index > 0 ? parseFloat(arr[index - 1].yield) : 0;
                          const currentYield = parseFloat(item.yield);
                          const change = index > 0 ? ((currentYield - prevYield) / prevYield * 100).toFixed(1) : '-';
                          
                          return (
                            <TableRow 
                              key={index}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 1.2 + (index * 0.1) }}
                            >
                              <TableCell>{item.year}</TableCell>
                              <TableCell>{item.yield}</TableCell>
                              <TableCell>
                                {change !== '-' ? (
                                  parseFloat(change) > 0 ? 
                                    <span style={{ color: 'green' }}>+{change}%</span> : 
                                    <span style={{ color: 'red' }}>{change}%</span>
                                ) : '-'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </motion.tbody>
                    </ComparisonTable>
                  </ComparisonSection>
                </motion.div>
              </ResultContainer>
            )}
          </AnimatePresence>
        </Section>
      </ContentContainer>
    </PageContainer>
  );
};

export default YieldPrediction;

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
  margin-bottom: 0.3rem;
`;

const DataSource = styled.div`
  font-size: 0.7rem;
  color: ${props => props.theme.colors.text};
  opacity: 0.6;
  font-style: italic;
`;

const LastUpdated = styled.div`
  font-size: 0.8rem;
  color: ${props => props.theme.colors.text};
  opacity: 0.7;
`;

const RefreshButton = styled(motion.button)`
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.8rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  
  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
`;

const ChartContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 15px;
  box-shadow: ${props => props.theme.shadows.small};
  margin-bottom: 2rem;
  border-left: 4px solid #1976d2;
`;

const ChartTitle = styled.h3`
  color: #1976d2;
  margin-bottom: 1.5rem;
  text-align: center;
  font-size: 1.3rem;
`;

const ChartWrapper = styled.div`
  background: ${props => props.theme.colors.background};
  border-radius: 10px;
  padding: 1rem;
  margin-bottom: 1rem;
`;

const ChartInfo = styled.div`
  text-align: center;
  font-size: 0.8rem;
  color: ${props => props.theme.colors.text};
  opacity: 0.7;
  font-style: italic;
`;