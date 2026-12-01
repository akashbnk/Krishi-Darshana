import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const FormSection = styled(motion.section)`
  background: white;
  padding: 2rem;
  margin-bottom: 2rem;
  border-radius: 15px;
  box-shadow: 0 0 15px rgba(0,0,0,0.1);
`;

const FormTitle = styled.h2`
  color: #2e7d32;
  margin-bottom: 1.5rem;
`;

const FormGroup = styled(motion.div)`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
`;

const Select = styled.select`
  padding: 0.8rem;
  width: 100%;
  max-width: 500px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
`;

const Input = styled.input`
  padding: 0.8rem;
  width: 100%;
  max-width: 500px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
`;

const Button = styled(motion.button)`
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  
  &:hover {
    background-color: #45a049;
  }
`;

const Result = styled(motion.div)`
  margin-top: 1.5rem;
  padding: 1rem;
  background-color: #f1f8e9;
  border-radius: 8px;
  font-weight: bold;
  border-left: 4px solid #4caf50;
`;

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
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const CropRecommendation = () => {
  const [formData, setFormData] = useState({
    soil: 'loamy',
    temperature: '',
    rainfall: ''
  });
  const [recommendation, setRecommendation] = useState('');
  const [showResult, setShowResult] = useState(false);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const recommendCrop = () => {
    const { soil, temperature, rainfall } = formData;
    
    // Mock logic for crop recommendation
    let result = 'Wheat';
    if (soil === 'loamy' && parseFloat(temperature) > 25 && parseFloat(rainfall) > 200) {
      result = 'Rice';
    } else if (soil === 'sandy' && parseFloat(temperature) > 30) {
      result = 'Maize';
    }
    
    setRecommendation(result);
    setShowResult(true);
  };

  return (
    <FormSection
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <FormTitle>Crop Recommendation</FormTitle>
      <form>
        <FormGroup variants={itemVariants}>
          <Label htmlFor="soil">Soil Type:</Label>
          <Select 
            id="soil" 
            value={formData.soil} 
            onChange={handleChange}
          >
            <option value="loamy">Loamy</option>
            <option value="clay">Clay</option>
            <option value="sandy">Sandy</option>
          </Select>
        </FormGroup>

        <FormGroup variants={itemVariants}>
          <Label htmlFor="temperature">Temperature (°C):</Label>
          <Input 
            type="number" 
            id="temperature" 
            value={formData.temperature} 
            onChange={handleChange} 
            required 
          />
        </FormGroup>

        <FormGroup variants={itemVariants}>
          <Label htmlFor="rainfall">Rainfall (mm):</Label>
          <Input 
            type="number" 
            id="rainfall" 
            value={formData.rainfall} 
            onChange={handleChange} 
            required 
          />
        </FormGroup>

        <Button
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={recommendCrop}
          type="button"
        >
          Recommend Crop
        </Button>
      </form>
      
      {showResult && (
        <Result
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          Recommended Crop: {recommendation}
        </Result>
      )}
    </FormSection>
  );
};

export default CropRecommendation;