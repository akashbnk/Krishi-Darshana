import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const CardContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: ${props => props.theme.shadows.small};
  border-left: 5px solid ${props => props.borderColor || '#4caf50'};
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const CropInfo = styled.div`
  flex: 1;
`;

const CropName = styled.h3`
  margin: 0 0 8px 0;
  color: ${props => props.theme.colors.text};
  font-size: 1.2rem;
`;

const ConfidenceBar = styled.div`
  display: flex;
  align-items: center;
  margin-top: 8px;
`;

const ConfidenceLabel = styled.span`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.textMuted};
  margin-right: 8px;
`;

const ConfidenceValue = styled.span`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.text};
  font-weight: 500;
`;

const ProgressBarContainer = styled.div`
  flex: 1;
  height: 8px;
  background-color: rgba(255,255,255,0.08);
  border-radius: 4px;
  margin: 0 8px;
  overflow: hidden;
`;

const ProgressBarFill = styled.div`
  height: 100%;
  width: ${props => props.percentage}%;
  background-color: ${props => {
    if (props.percentage >= 90) return '#4caf50';
    if (props.percentage >= 70) return '#8bc34a';
    if (props.percentage >= 50) return '#ffeb3b';
    return '#ff9800';
  }};
  border-radius: 4px;
  transition: width 1s ease-in-out;
`;

const YieldInfo = styled.div`
  text-align: right;
  padding-left: 16px;
`;

const YieldLabel = styled.div`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.textMuted};
`;

const YieldValue = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
`;

const CropRecommendationCard = ({ crop, confidence, expectedYield, borderColor }) => {
  return (
    <CardContainer 
      borderColor={borderColor}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ 
        y: -5, 
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
        transition: { duration: 0.2 }
      }}
    >
      <CropInfo>
        <CropName>{crop}</CropName>
        <ConfidenceBar>
          <ConfidenceLabel>Confidence:</ConfidenceLabel>
          <ProgressBarContainer>
            <ProgressBarFill percentage={confidence} />
          </ProgressBarContainer>
          <ConfidenceValue>{confidence}%</ConfidenceValue>
        </ConfidenceBar>
      </CropInfo>
      <YieldInfo>
        <YieldLabel>Expected Yield</YieldLabel>
        <YieldValue>{expectedYield} t/ha</YieldValue>
      </YieldInfo>
    </CardContainer>
  );
};

export default CropRecommendationCard;