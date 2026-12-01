import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const HeaderContainer = styled(motion.header)`
  background: ${props => props.theme.gradients.primary};
  color: white;
  padding: 2rem 1rem;
  text-align: center;
  box-shadow: ${props => props.theme.shadows.medium};
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 60%);
    opacity: 0;
    animation: pulse 8s infinite;
  }
  
  @keyframes pulse {
    0% { transform: scale(0.8); opacity: 0; }
    50% { opacity: 0.5; }
    100% { transform: scale(1.2); opacity: 0; }
  }
`;

const UserSection = styled(motion.div)`
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 0.5rem 1rem;
  border-radius: 25px;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  font-size: 0.85rem;
  
  .username {
    font-weight: 600;
    color: white;
  }
  
  .role {
    color: rgba(255, 255, 255, 0.8);
    text-transform: capitalize;
  }
`;

const LogoutButton = styled(motion.button)`
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-1px);
  }
`;

const Title = styled(motion.h1)`
  font-size: 2.8rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(to right, #ffffff, #e0f7fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 2px 10px rgba(0,0,0,0.1);
  position: relative;
  display: inline-block;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 25%;
    width: 50%;
    height: 3px;
    background: ${props => props.theme.colors.accent1};
    transform-origin: center;
    transform: scaleX(0);
    transition: transform 0.6s ease;
  }
  
  &:hover::after {
    transform: scaleX(1);
  }
`;

const Subtitle = styled(motion.p)`
  font-size: 1.3rem;
  max-width: 800px;
  margin: 0 auto;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 3px rgba(0,0,0,0.2);
`;

const ColorfulDot = styled(motion.span)`
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin: 0 5px;
  background-color: ${props => props.color};
`;

const letterVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: i => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.5,
      type: "spring",
      stiffness: 100
    }
  })
};

const Header = () => {
  const { user, logout } = useAuth();
  const titleText = "Krishi Darshana";
  const colors = [
    '#FFD166', // Accent1
    '#06D6A0', // Accent2
    '#118AB2', // Accent3
    '#9B5DE5'  // Accent4
  ];

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };
  
  return (
    <HeaderContainer
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.8,
        type: "spring",
        stiffness: 50
      }}
    >
      {user && (
        <UserSection
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <UserInfo>
            <div className="username">👤 {user.username}</div>
            <div className="role">{user.role}</div>
          </UserInfo>
          <LogoutButton
            onClick={handleLogout}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🚪 Logout
          </LogoutButton>
        </UserSection>
      )}

      <Title>
        {titleText.split('').map((letter, i) => (
          <motion.span
            key={i}
            custom={i}
            variants={letterVariants}
            initial="hidden"
            animate="visible"
            style={{ display: 'inline-block' }}
          >
            {letter === ' ' ? '\u00A0' : letter}
          </motion.span>
        ))}
      </Title>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.5 }}
      >
        {colors.map((color, i) => (
          <ColorfulDot 
            key={i} 
            color={color}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              delay: 1.4 + (i * 0.1),
              type: "spring",
              stiffness: 300
            }}
          />
        ))}
      </motion.div>
      
      <Subtitle
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.8 }}
      >
        IOT Based Web Portal for Crop Recommendation and Yield Prediction using ML
      </Subtitle>
    </HeaderContainer>
  );
};

export default Header;