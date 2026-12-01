import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useRef } from 'react';
import useTilt from '../hooks/useTilt';

const HomeContainer = styled.div`
  padding: 2rem;
`;

const HeroSection = styled(motion.section)`
  background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('/images/farm-background.jpg');
  background-size: cover;
  background-position: center;
  color: white;
  padding: 4rem 2rem;
  border-radius: 15px;
  margin-bottom: 2rem;
  text-align: center;
`;

const HeroTitle = styled(motion.h1)`
  font-size: 2.5rem;
  margin-bottom: 1rem;
`;

const HeroSubtitle = styled(motion.p)`
  font-size: 1.2rem;
  max-width: 800px;
  margin: 0 auto 2rem;
`;

const FeaturesContainer = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
`;

const FeatureCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  padding: 2rem;
  border-radius: 15px;
  box-shadow: ${props => props.theme.shadows.medium};
  text-align: center;
  transition: background 0.3s ease, color 0.3s ease;
`;

const FeatureTitle = styled.h3`
  color: ${props => props.theme.colors.primary};
  margin-bottom: 1rem;
`;

const FeatureDescription = styled.p`
  color: ${props => props.theme.colors.textMuted};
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
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const HomePage = () => {
  const cardRefs = [useRef(null), useRef(null), useRef(null)];
  // Call hooks at top level, not inside loops/callbacks
  useTilt(cardRefs[0]);
  useTilt(cardRefs[1]);
  useTilt(cardRefs[2]);

  return (
    <HomeContainer>
      <HeroSection
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <HeroTitle
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          Welcome to Krishi Darshana
        </HeroTitle>
        <HeroSubtitle
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          An IoT-based platform for smart agriculture, providing crop recommendations and yield predictions using machine learning.
        </HeroSubtitle>
        <Button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          Get Started
        </Button>
      </HeroSection>

      <FeaturesContainer
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <FeatureCard 
          ref={cardRefs[0]}
          variants={itemVariants}
          whileHover={{ y: -10, boxShadow: '0 10px 20px rgba(0, 0, 0, 0.15)' }}
        >
          <FeatureTitle>Crop Recommendation</FeatureTitle>
          <FeatureDescription>
            Get personalized crop recommendations based on soil type, temperature, and rainfall data to maximize your yield.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard 
          ref={cardRefs[1]}
          variants={itemVariants}
          whileHover={{ y: -10, boxShadow: '0 10px 20px rgba(0, 0, 0, 0.15)' }}
        >
          <FeatureTitle>Yield Prediction</FeatureTitle>
          <FeatureDescription>
            Predict your crop yield based on various factors like crop type, area, and fertilizer usage using our ML models.
          </FeatureDescription>
        </FeatureCard>

        <FeatureCard 
          ref={cardRefs[2]}
          variants={itemVariants}
          whileHover={{ y: -10, boxShadow: '0 10px 20px rgba(0, 0, 0, 0.15)' }}
        >
          <FeatureTitle>IoT Integration</FeatureTitle>
          <FeatureDescription>
            Connect IoT sensors to monitor soil moisture, temperature, humidity, and other critical parameters in real-time.
          </FeatureDescription>
        </FeatureCard>
      </FeaturesContainer>
    </HomeContainer>
  );
};

export default HomePage;