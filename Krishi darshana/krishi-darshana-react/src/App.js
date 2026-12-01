import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components';
import { AnimatePresence, motion } from 'framer-motion';
import './App.css';
import lightTheme, { darkTheme } from './theme';
import ThemeToggle from './components/ThemeToggle';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Components
import Header from './components/Header';
import Navigation from './components/Navigation';

// Pages
import HomePage from './pages/HomePage';
import CropRecommendation from './pages/CropRecommendation';
import YieldPrediction from './pages/YieldPrediction';
import SoilAnalysis from './pages/SoilAnalysis';
import SensorData from './pages/SensorData';
import LiveDashboardPage from './pages/LiveDashboard';
import Dashboard from './components/Dashboard';
import Login from './pages/Login';

const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    font-family: 'Roboto', sans-serif;
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
    transition: all 0.3s ease;
  }
  
  button {
    cursor: pointer;
    border: none;
    border-radius: ${props => props.theme.borderRadius.medium};
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: ${props => props.theme.shadows.medium};
    }
  }
  
  input, select, textarea {
    border-radius: ${props => props.theme.borderRadius.medium};
    border: 1px solid #ddd;
    padding: 10px;
    transition: all 0.3s ease;
    
    &:focus {
      border-color: ${props => props.theme.colors.primary};
      box-shadow: 0 0 0 2px rgba(46, 139, 87, 0.2);
      outline: none;
    }
  }
`;

const AppContainer = styled(motion.div)`
  font-family: 'Roboto', sans-serif;
  background: ${props => props.theme.gradients.appBg};
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 5px;
    background: ${props => props.theme.gradients.primary};
    z-index: 10;
  }
`;

const MainContent = styled(motion.main)`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem;
  border-radius: ${props => props.theme.borderRadius.large};
`;

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.5,
      ease: "easeOut"
    }
  },
  exit: { 
    opacity: 0,
    y: -20,
    transition: { 
      duration: 0.3,
      ease: "easeIn"
    }
  }
};

const AppContent = () => {
  const [mode, setMode] = React.useState('light');
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') setMode(saved);
      else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) setMode('dark');
    } catch (e) {}
  }, []);

  const theme = mode === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <AppContainer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {isAuthenticated && <ThemeToggle mode={mode} onToggle={() => {
          setMode(m => {
            const next = m === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem('theme', next); } catch (e) {}
            return next;
          });
        }} />}
        
        {isAuthenticated && <Header />}
        {isAuthenticated && <Navigation />}
        
        <MainContent
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/login" element={
                isAuthenticated ? <Navigate to="/" replace /> : (
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <Login />
                  </motion.div>
                )
              } />
              
              <Route path="/" element={
                <ProtectedRoute>
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <HomePage />
                  </motion.div>
                </ProtectedRoute>
              } />
              
              <Route path="/crop-recommendation" element={
                <ProtectedRoute>
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <CropRecommendation />
                  </motion.div>
                </ProtectedRoute>
              } />
              
              <Route path="/yield-prediction" element={
                <ProtectedRoute>
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <YieldPrediction />
                  </motion.div>
                </ProtectedRoute>
              } />
              
              <Route path="/soil-analysis" element={
                <ProtectedRoute>
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <SoilAnalysis />
                  </motion.div>
                </ProtectedRoute>
              } />
              
              <Route path="/sensor-data" element={
                <ProtectedRoute>
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <SensorData />
                  </motion.div>
                </ProtectedRoute>
              } />
              
              <Route path="/live-dashboard" element={
                <ProtectedRoute>
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <LiveDashboardPage />
                  </motion.div>
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
                    <Dashboard />
                  </motion.div>
                </ProtectedRoute>
              } />
              
              {/* Redirect any unknown routes to login if not authenticated, or home if authenticated */}
              <Route path="*" element={
                <Navigate to={isAuthenticated ? "/" : "/login"} replace />
              } />
            </Routes>
          </AnimatePresence>
        </MainContent>
      </AppContainer>
    </ThemeProvider>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
