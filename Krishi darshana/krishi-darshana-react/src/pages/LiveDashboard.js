import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import LiveDashboard from '../components/LiveDashboard';

const PageContainer = styled(motion.div)`
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
`;

const LiveDashboardPage = () => {
  return (
    <PageContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <LiveDashboard />
    </PageContainer>
  );
};

export default LiveDashboardPage;