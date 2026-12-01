import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const ChartContainer = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border-radius: 12px;
  padding: 20px;
  box-shadow: ${props => props.theme.shadows.small};
  margin-bottom: 20px;
`;

const ChartTitle = styled.h3`
  margin-top: 0;
  margin-bottom: 16px;
  color: ${props => props.theme.colors.text};
`;

const BarContainer = styled.div`
  margin-bottom: 24px;
`;

const BarLabel = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
`;

const CropName = styled.span`
  font-weight: 500;
`;

const PercentageValue = styled.span`
  color: ${props => props.theme.colors.textMuted};
`;

const BarOuter = styled.div`
  height: 12px;
  background-color: rgba(255,255,255,0.08);
  border-radius: 6px;
  overflow: hidden;
`;

const BarInner = styled(motion.div)`
  height: 100%;
  width: ${props => props.percentage}%;
  background-color: ${props => props.color};
  border-radius: 6px;
`;

const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 16px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
`;

const LegendColor = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 3px;
  background-color: ${props => props.color};
  margin-right: 6px;
`;

const LegendText = styled.span`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.textMuted};
`;

const CropSuitabilityChart = ({ data }) => {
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

  const barVariants = {
    hidden: { width: 0 },
    visible: width => ({
      width: `${width}%`,
      transition: { duration: 1, ease: "easeOut" }
    })
  };

  return (
    <ChartContainer
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <ChartTitle>Crop Suitability (%)</ChartTitle>
      
      {data.map((item, index) => (
        <BarContainer key={index}>
          <BarLabel>
            <CropName>{item.crop}</CropName>
            <PercentageValue>{item.percentage}%</PercentageValue>
          </BarLabel>
          <BarOuter>
            <BarInner 
              color={item.color}
              custom={item.percentage}
              variants={barVariants}
              initial="hidden"
              animate="visible"
              percentage={item.percentage}
            />
          </BarOuter>
        </BarContainer>
      ))}

      <Legend>
        <LegendItem>
          <LegendColor color="#4caf50" />
          <LegendText>Highly Suitable (90-100%)</LegendText>
        </LegendItem>
        <LegendItem>
          <LegendColor color="#8bc34a" />
          <LegendText>Suitable (70-89%)</LegendText>
        </LegendItem>
        <LegendItem>
          <LegendColor color="#ffeb3b" />
          <LegendText>Moderately Suitable (50-69%)</LegendText>
        </LegendItem>
        <LegendItem>
          <LegendColor color="#ff9800" />
          <LegendText>Marginally Suitable (&lt;50%)</LegendText>
        </LegendItem>
      </Legend>
    </ChartContainer>
  );
};

export default CropSuitabilityChart;