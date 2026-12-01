import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const ToggleButton = styled(motion.button)`
  position: fixed;
  left: 16px;
  top: 16px;
  z-index: 1000;
  background: ${props => props.theme.colors.surface};
  color: ${props => props.theme.colors.text};
  border: 1px solid ${props => props.theme.colors.outline};
  border-radius: 999px;
  padding: 10px 14px;
  box-shadow: ${props => props.theme.shadows.small};
`;

const ThemeToggle = ({ mode, onToggle }) => {
  return (
    <ToggleButton
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={onToggle}
      aria-label="Toggle dark mode"
    >
      {mode === 'dark' ? '☀️ Light' : '🌙 Dark'}
    </ToggleButton>
  );
};

export default ThemeToggle;


