// theme.js - Light/Dark themes for Krishi Darshana

const base = {
  shadows: {
    small: '0 2px 8px rgba(0, 0, 0, 0.12)',
    medium: '0 6px 18px rgba(0, 0, 0, 0.18)',
    large: '0 14px 30px rgba(0, 0, 0, 0.22)'
  },
  animations: {
    fast: '0.2s',
    medium: '0.4s',
    slow: '0.8s'
  },
  borderRadius: {
    small: '6px',
    medium: '12px',
    large: '18px',
    round: '50%'
  }
};

export const lightTheme = {
  ...base,
  mode: 'light',
  colors: {
    primary: '#2E8B57',
    secondary: '#FF6B6B',
    accent1: '#FFD166',
    accent2: '#06D6A0',
    accent3: '#118AB2',
    accent4: '#9B5DE5',
    background: '#F7F9FB',
    surface: '#FFFFFF',
    text: '#1E293B',
    textMuted: '#475569',
    outline: 'rgba(15, 23, 42, 0.08)'
  },
  gradients: {
    primary: 'linear-gradient(135deg, #2E8B57 0%, #06D6A0 100%)',
    secondary: 'linear-gradient(135deg, #FF6B6B 0%, #FFD166 100%)',
    accent: 'linear-gradient(135deg, #118AB2 0%, #9B5DE5 100%)',
    appBg: 'linear-gradient(180deg, #F7F9FB 0%, #EAF2EF 100%)'
  }
};

export const darkTheme = {
  ...base,
  mode: 'dark',
  colors: {
    primary: '#7AE4B1',
    secondary: '#FF6B8B',
    accent1: '#FDD26E',
    accent2: '#2EE6B5',
    accent3: '#5CC7FF',
    accent4: '#B897FF',
    background: '#0B1110',
    surface: '#111816',
    text: '#E6F3EE',
    textMuted: '#A3B4AE',
    outline: 'rgba(255, 255, 255, 0.08)'
  },
  gradients: {
    primary: 'linear-gradient(135deg, #0D5C3B 0%, #16A085 100%)',
    secondary: 'linear-gradient(135deg, #3D2C4F 0%, #7A3EB1 100%)',
    accent: 'linear-gradient(135deg, #103B57 0%, #3E2C6B 100%)',
    appBg: 'radial-gradient(1200px 600px at 10% -10%, rgba(30, 200, 160, 0.12) 0%, transparent 60%), radial-gradient(1000px 500px at 90% 10%, rgba(180, 120, 255, 0.12) 0%, transparent 60%), linear-gradient(180deg, #0B1110 0%, #0E1413 100%)'
  }
};

export default lightTheme;