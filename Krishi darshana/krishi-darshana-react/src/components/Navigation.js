import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';

const NavContainer = styled(motion.nav)`
  position: sticky;
  top: 0;
  z-index: 50;
  backdrop-filter: saturate(180%) blur(12px);
  -webkit-backdrop-filter: saturate(180%) blur(12px);
  background: rgba(16, 18, 20, ${props => props.theme.mode === 'dark' ? 0.55 : 0.25});
  border-bottom: 1px solid ${props => props.theme.colors.outline};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
    animation: shimmer 2s infinite;
  }
  
  @keyframes shimmer {
    0% { left: -100%; }
    100% { left: 100%; }
  }
`;

const NavInner = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
`;

const Logo = styled(motion(Link))`
  text-decoration: none;
  font-weight: 800;
  letter-spacing: 0.3px;
  color: ${props => props.theme.colors.text};
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 0;
    height: 2px;
    background: ${props => props.theme.colors.accent1};
    transition: width 0.3s ease;
  }
  
  &:hover::after {
    width: 100%;
  }
`;

const NavLink = styled(motion(Link))`
  color: ${props => props.theme.colors.text};
  text-decoration: none;
  margin: 0 6px;
  padding: 8px 14px;
  border-radius: ${props => props.theme.borderRadius.medium};
  font-weight: 500;
  position: relative;
  overflow: hidden;
  border: 1px solid transparent;
  background: linear-gradient(${props => props.theme.mode === 'dark' ? 'rgba(255,255,255,0.06), rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6), rgba(255,255,255,0.4)'});
  box-shadow: ${props => props.theme.shadows.small};
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
    transform: translateX(-100%);
    transition: transform 0.6s ease;
  }
  
  &:hover::before {
    transform: translateX(100%);
  }
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }
  
  ${props => props.active && `
    background: linear-gradient(135deg, ${props.theme.colors.accent3}22, ${props.theme.colors.accent4}22);
    border-color: ${props.theme.colors.outline};
    transform: translateY(-1px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  `}
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
`;

const Links = styled.div`
  display: flex;
  align-items: center;
  position: relative;
`;

const ActiveIndicator = styled(motion.div)`
  position: absolute;
  bottom: -2px;
  height: 3px;
  background: linear-gradient(90deg, ${props => props.theme.colors.accent1}, ${props => props.theme.colors.accent2});
  border-radius: 2px;
  z-index: 10;
`;

const navVariants = {
  hidden: { opacity: 0, y: -50, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: { 
      duration: 0.8,
      ease: "easeOut",
      when: "beforeChildren",
      staggerChildren: 0.15
    }
  }
};

const linkVariants = {
  hidden: { opacity: 0, y: -20, x: -10, scale: 0.8 },
  visible: { 
    opacity: 1, 
    y: 0,
    x: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 20
    }
  },
  hover: { 
    scale: 1.08,
    y: -2,
    transition: {
      type: "spring",
      stiffness: 600,
      damping: 15
    }
  },
  tap: {
    scale: 0.95,
    transition: {
      type: "spring",
      stiffness: 800,
      damping: 15
    }
  }
};

const logoVariants = {
  hidden: { opacity: 0, x: -30, scale: 0.9 },
  visible: { 
    opacity: 1, 
    x: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 20,
      delay: 0.2
    }
  },
  hover: {
    scale: 1.05,
    x: 2,
    transition: {
      type: "spring",
      stiffness: 500,
      damping: 15
    }
  }
};

const Navigation = () => {
  const location = useLocation();
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, left: 0 });
  
  const navLinks = useMemo(() => [
    { path: '/', label: 'Home' },
    { path: '/crop-recommendation', label: 'Crop Recommendation' },
    { path: '/yield-prediction', label: 'Yield Prediction' },
    { path: '/soil-analysis', label: 'Soil Analysis' },
    { path: '/sensor-data', label: 'Sensor Data' },
    { path: '/live-dashboard', label: 'Live Dashboard' },
    { path: '/dashboard', label: 'Dashboard' }
  ], []);
  
  useEffect(() => {
    try {
      if (navLinks && Array.isArray(navLinks) && location && location.pathname) {
        const activeLink = navLinks.find(link => link && link.path === location.pathname);
        if (activeLink && activeLink.path) {
          // Add a small delay to ensure DOM is ready
          const timer = setTimeout(() => {
            const linkElement = document.querySelector(`[href="${activeLink.path}"]`);
            if (linkElement) {
              const { offsetLeft, offsetWidth } = linkElement;
              setIndicatorStyle({
                width: offsetWidth,
                left: offsetLeft
              });
            }
          }, 100);
          
          return () => clearTimeout(timer);
        }
      }
    } catch (error) {
      console.warn('Navigation indicator update failed:', error);
    }
  }, [location.pathname, navLinks, location]);
  
  return (
    <NavContainer variants={navVariants} initial="hidden" animate="visible">
      <NavInner>
        <Logo 
          to="/"
          variants={logoVariants}
          whileHover="hover"
          whileTap="tap"
        >
          Krishi
        </Logo>
        <Links>
          {navLinks && Array.isArray(navLinks) && navLinks.map((link, index) => (
            <NavLink 
              key={link.path || index}
              to={link.path} 
              variants={linkVariants}
              whileHover="hover"
              whileTap="tap"
              active={location.pathname === link.path ? 1 : 0}
            >
              {link.label}
            </NavLink>
          ))}
          <ActiveIndicator
            initial={false}
            animate={{
              width: indicatorStyle.width,
              x: indicatorStyle.left,
              opacity: indicatorStyle.width > 0 ? 1 : 0
            }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 25,
              duration: 0.3
            }}
          />
        </Links>
      </NavInner>
    </NavContainer>
  );
};

export default Navigation;