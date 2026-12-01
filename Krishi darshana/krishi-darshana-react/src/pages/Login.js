import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Keyframe animations
const float = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
`;

const LoginContainer = styled(motion.div)`
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, 
    #1e3c72 0%, 
    #2a5298 25%, 
    #4caf50 50%, 
    #81c784 75%, 
    #a5d6a7 100%
  );
  position: fixed;
  top: 0;
  left: 0;
  overflow: hidden;
  padding: 1rem;
  box-sizing: border-box;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: 
      radial-gradient(circle at 20% 80%, rgba(120, 200, 80, 0.3) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(46, 125, 50, 0.3) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
    animation: ${pulse} 4s ease-in-out infinite;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="agricultural" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M25,5 Q30,15 25,25 Q20,15 25,5" fill="rgba(255,255,255,0.05)"/><circle cx="10" cy="40" r="2" fill="rgba(255,255,255,0.03)"/><path d="M40,10 L45,20 L40,30 L35,20 Z" fill="rgba(255,255,255,0.04)"/></pattern></defs><rect width="100" height="100" fill="url(%23agricultural)"/></svg>');
    opacity: 0.6;
    animation: ${float} 20s ease-in-out infinite;
  }
`;

const LoginCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 
    0 15px 35px rgba(0, 0, 0, 0.1),
    0 0 0 1px rgba(255, 255, 255, 0.3);
  width: 100%;
  max-width: 320px;
  position: relative;
  z-index: 10;
  border: 1px solid rgba(76, 175, 80, 0.3);
`;

const LogoSection = styled.div`
  text-align: center;
  margin-bottom: 1rem;
`;

const Logo = styled(motion.div)`
  font-size: 2.5rem;
  margin-bottom: 0.3rem;
`;

const AppName = styled(motion.h1)`
  color: #2e7d32;
  font-size: 1.4rem;
  font-weight: 700;
  margin: 0;
  background: linear-gradient(135deg, #1b5e20, #4caf50);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Tagline = styled(motion.p)`
  color: #666;
  font-size: 0.7rem;
  margin: 0.2rem 0 0 0;
  font-weight: 500;
`;

const LoginForm = styled(motion.form)`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const InputGroup = styled(motion.div)`
  position: relative;
`;

const InputLabel = styled.label`
  display: block;
  color: #2e7d32;
  font-weight: 600;
  margin-bottom: 0.3rem;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const InputField = styled(motion.input)`
  width: 100%;
  padding: 0.7rem 0.7rem 0.7rem 2.2rem;
  border: 1px solid #e8f5e9;
  border-radius: 8px;
  font-size: 0.85rem;
  transition: all 0.3s ease;
  background: #fafafa;
  box-sizing: border-box;
  
  &:focus {
    border-color: #4caf50;
    background: #ffffff;
    outline: none;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.1);
  }
  
  &::placeholder {
    color: #aaa;
    font-size: 0.8rem;
  }
`;

const InputIcon = styled.div`
  position: absolute;
  left: 0.7rem;
  top: 50%;
  transform: translateY(-50%);
  color: #4caf50;
  font-size: 1rem;
`;

const LoginButton = styled(motion.button)`
  background: linear-gradient(135deg, #2e7d32, #4caf50);
  color: white;
  border: none;
  padding: 0.8rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 0.5rem;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
  }
  
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
  }
`;

const DemoCredentials = styled(motion.div)`
  background: linear-gradient(135deg, #f0f7ff, #e3f2fd);
  border: 1px solid #bbdefb;
  border-radius: 8px;
  padding: 0.8rem;
  margin-bottom: 1rem;
  font-size: 0.7rem;
  
  h4 {
    margin: 0 0 0.5rem 0;
    color: #1976d2;
    font-size: 0.75rem;
    font-weight: 600;
  }
  
  .credential-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0.3rem 0;
    padding: 0.4rem;
    background: rgba(255, 255, 255, 0.7);
    border-radius: 4px;
    
    .role {
      font-weight: 600;
      color: #1976d2;
      font-size: 0.7rem;
    }
    
    .credentials {
      font-family: 'Courier New', monospace;
      color: #555;
      font-size: 0.65rem;
    }
  }
`;

const ErrorMessage = styled(motion.div)`
  background: #ffebee;
  color: #c62828;
  padding: 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  border-left: 3px solid #c62828;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SuccessMessage = styled(motion.div)`
  background: #e8f5e8;
  color: #2e7d32;
  padding: 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  border-left: 3px solid #2e7d32;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ForgotPassword = styled(motion.a)`
  color: #4caf50;
  text-decoration: none;
  font-size: 0.7rem;
  text-align: center;
  margin-top: 0.5rem;
  display: block;
  
  &:hover {
    text-decoration: underline;
  }
`;

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  // Clear any existing authentication on component mount
  useEffect(() => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    // Simulate authentication
    setTimeout(() => {
      if (formData.username === 'farmer' && formData.password === 'krishi123') {
        const userData = {
          username: formData.username,
          role: 'farmer',
          loginTime: new Date().toISOString()
        };
        
        setSuccess('Login successful! Redirecting to dashboard...');
        login(userData);
        
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else if (formData.username === 'admin' && formData.password === 'admin123') {
        const userData = {
          username: formData.username,
          role: 'admin',
          loginTime: new Date().toISOString()
        };
        
        setSuccess('Admin login successful! Redirecting to dashboard...');
        login(userData);
        
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setError('Invalid username or password. Please try again.');
      }
      setIsLoading(false);
    }, 1000);
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  return (
    <LoginContainer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <LoginCard
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <LogoSection>
          <Logo
            variants={itemVariants}
            animate={{ 
              rotate: [0, 5, -5, 0],
              transition: { duration: 4, repeat: Infinity, repeatDelay: 3 }
            }}
          >
            🌾
          </Logo>
          <AppName variants={itemVariants}>
            Krishi Darshana
          </AppName>
          <Tagline variants={itemVariants}>
            Smart Agriculture System
          </Tagline>
        </LogoSection>

        <motion.div variants={itemVariants}>
          <DemoCredentials>
            <h4>🔑 Demo Credentials</h4>
            <div className="credential-item">
              <span className="role">👨‍🌾 Farmer</span>
              <span className="credentials">farmer / krishi123</span>
            </div>
            <div className="credential-item">
              <span className="role">👨‍💼 Admin</span>
              <span className="credentials">admin / admin123</span>
            </div>
          </DemoCredentials>
        </motion.div>

        <LoginForm onSubmit={handleSubmit} variants={itemVariants}>
          {error && (
            <ErrorMessage
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <span>❌</span>
              <span>{error}</span>
            </ErrorMessage>
          )}

          {success && (
            <SuccessMessage
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <span>✅</span>
              <span>{success}</span>
            </SuccessMessage>
          )}

          <InputGroup variants={itemVariants}>
            <InputLabel htmlFor="username">Username</InputLabel>
            <div style={{ position: 'relative' }}>
              <InputIcon>👤</InputIcon>
              <InputField
                type="text"
                id="username"
                name="username"
                placeholder="farmer or admin"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
          </InputGroup>

          <InputGroup variants={itemVariants}>
            <InputLabel htmlFor="password">Password</InputLabel>
            <div style={{ position: 'relative' }}>
              <InputIcon>🔒</InputIcon>
              <InputField
                type="password"
                id="password"
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </InputGroup>

          <LoginButton
            type="submit"
            disabled={isLoading}
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isLoading ? (
              <>
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  style={{ display: 'inline-block', marginRight: '5px' }}
                >
                  🔄
                </motion.span>
                Logging in...
              </>
            ) : (
              <>🚀 Login</>
            )}
          </LoginButton>

          <ForgotPassword
            href="#"
            variants={itemVariants}
          >
            Forgot password?
          </ForgotPassword>
        </LoginForm>
      </LoginCard>
    </LoginContainer>
  );
};

export default Login;