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

const YieldPrediction = () => {
  const [formData, setFormData] = useState({
    crop: 'rice',
    area: '',
    fertilizer: ''
  });
  const [prediction, setPrediction] = useState('');
  const [showResult, setShowResult] = useState(false);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const predictYield = () => {
    const { crop, area, fertilizer } = formData;
    
    // Mock logic for yield prediction
    let yieldPerHectare = 2;
    if (crop === 'rice') {
      yieldPerHectare = 3.5;
    } else if (crop === 'wheat') {
      yieldPerHectare = 2.8;
    } else if (crop === 'maize') {
      yieldPerHectare = 4.2;
    }

    const totalYield = yieldPerHectare * parseFloat(area) + (parseFloat(fertilizer) * 0.1);
    setPrediction(totalYield.toFixed(2));
    setShowResult(true);
  };

  return (
    <FormSection
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <FormTitle>Yield Prediction</FormTitle>
      <form>
        <FormGroup variants={itemVariants}>
          <Label htmlFor="crop">Crop:</Label>
          <Select 
            id="crop" 
            value={formData.crop} 
            onChange={handleChange}
          >
            <option value="rice">Rice</option>
            <option value="wheat">Wheat</option>
            <option value="maize">Maize</option>
          </Select>
        </FormGroup>

        <FormGroup variants={itemVariants}>
          <Label htmlFor="area">Area (hectares):</Label>
          <Input 
            type="number" 
            id="area" 
            value={formData.area} 
            onChange={handleChange} 
            required 
          />
        </FormGroup>

        <FormGroup variants={itemVariants}>
          <Label htmlFor="fertilizer">Fertilizer Use (kg/ha):</Label>
          <Input 
            type="number" 
            id="fertilizer" 
            value={formData.fertilizer} 
            onChange={handleChange} 
            required 
          />
        </FormGroup>

        <Button
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={predictYield}
          type="button"
        >
          Predict Yield
        </Button>
      </form>
      
      {showResult && (
        <Result
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          Predicted Yield: {prediction} tons
        </Result>
      )}
    </FormSection>
  );
};

export default YieldPrediction;