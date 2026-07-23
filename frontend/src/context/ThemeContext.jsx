// import { createContext, useContext, useState } from 'react';

// const ThemeContext = createContext();

// export const themes = {
//   dark: {
//     bg:         '#0f1318',
//     surface:    '#1a2028',
//     surface2:   '#222d38',
//     surface3:   '#2a3744',
//     border:     '#2e3d4f',
//     text:       '#e8edf2',
//     textMuted:  '#7a8fa6',
//     textSub:    '#4a6080',
//     accent:     '#00c896',
//     accentDim:  '#00c89620',
//     danger:     '#ff5c5c',
//     cardShadow: '0 4px 24px rgba(0,0,0,0.4)',
//   },
//   light: {
//     bg:         '#f4f6f9',
//     surface:    '#ffffff',
//     surface2:   '#f0f4f8',
//     surface3:   '#e4eaf2',
//     border:     '#dce3ec',
//     text:       '#0f1a2a',
//     textMuted:  '#5a7394',
//     textSub:    '#94a8be',
//     accent:     '#00a87a',
//     accentDim:  '#00a87a20',
//     danger:     '#e53935',
//     cardShadow: '0 4px 24px rgba(0,0,0,0.08)',
//   }
// };

// export function ThemeProvider({ children }) {
//   const [mode, setMode] = useState(
//     localStorage.getItem('crm_theme') || 'dark'
//   );
//   const toggleTheme = () => {
//     const next = mode === 'dark' ? 'light' : 'dark';
//     setMode(next);
//     localStorage.setItem('crm_theme', next);
//   };
//   return (
//     <ThemeContext.Provider value={{ mode, theme: themes[mode], toggleTheme }}>
//       {children}
//     </ThemeContext.Provider>
//   );
// }

// export const useTheme = () => useContext(ThemeContext);




// src/context/ThemeContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

const themes = {
  light: {
    bg: '#f0f2f5',
    bgGradient: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
    surface: '#ffffff',
    surface2: '#f8f9fa',
    surface3: '#f0f2f5',
    surfaceHover: '#f5f6f8',
    text: '#1a1d21',
    textSecondary: '#3d4248',
    textMuted: '#8696a0',
    textLight: '#a0aab4',
    border: '#e9edef',
    cardBorder: '#e0e4e8',
    primary: '#0066ff',
    primaryLight: '#e8f0fe',
    primaryDark: '#0052cc',
    accent: '#00a884',
    accentLight: '#e7f8f2',
    accentDark: '#008f6f',
    danger: '#dc3545',
    dangerLight: '#fde8ea',
    warning: '#ff9800',
    warningLight: '#fff3e0',
    success: '#00c853',
    successLight: '#e8f5e9',
    info: '#2196f3',
    infoLight: '#e3f2fd',
    shadow: '0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)',
    shadowMd: '0 4px 16px rgba(0,0,0,0.08), 0 8px 32px rgba(0,0,0,0.04)',
    shadowLg: '0 8px 32px rgba(0,0,0,0.1), 0 16px 48px rgba(0,0,0,0.06)',
    shadowXl: '0 12px 48px rgba(0,0,0,0.12), 0 24px 64px rgba(0,0,0,0.08)',
    navBg: 'rgba(255,255,255,0.85)',
    navBorder: 'rgba(0,0,0,0.06)',
    cardGradient: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
    overlayBg: 'rgba(0,0,0,0.3)',
    inputFocus: '0 0 0 3px rgba(0,102,255,0.15)',
    skeleton: '#e9edef',
  },
  dark: {
    bg: '#0b141a',
    bgGradient: 'linear-gradient(135deg, #0b141a 0%, #111b21 100%)',
    surface: '#1f2c34',
    surface2: '#233138',
    surface3: '#182229',
    surfaceHover: '#2a3942',
    text: '#e9edef',
    textSecondary: '#c5ccd2',
    textMuted: '#8696a0',
    textLight: '#667781',
    border: '#2a3942',
    cardBorder: '#2f3d47',
    primary: '#4d9bf0',
    primaryLight: '#1a2e42',
    primaryDark: '#6eb0f5',
    accent: '#00a884',
    accentLight: '#0c2e25',
    accentDark: '#06cf9c',
    danger: '#f15c6d',
    dangerLight: '#2d1619',
    warning: '#ffb74d',
    warningLight: '#2d2010',
    success: '#4caf50',
    successLight: '#0d2810',
    info: '#64b5f6',
    infoLight: '#0d1f30',
    shadow: '0 1px 3px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.2)',
    shadowMd: '0 4px 16px rgba(0,0,0,0.3), 0 8px 32px rgba(0,0,0,0.2)',
    shadowLg: '0 8px 32px rgba(0,0,0,0.35), 0 16px 48px rgba(0,0,0,0.25)',
    shadowXl: '0 12px 48px rgba(0,0,0,0.4), 0 24px 64px rgba(0,0,0,0.3)',
    navBg: 'rgba(31,44,52,0.9)',
    navBorder: 'rgba(255,255,255,0.06)',
    cardGradient: 'linear-gradient(145deg, #1f2c34 0%, #233138 100%)',
    overlayBg: 'rgba(0,0,0,0.5)',
    inputFocus: '0 0 0 3px rgba(77,155,240,0.2)',
    skeleton: '#2a3942',
  }
};

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('crm_theme') || 'dark');
  
  useEffect(() => {
    localStorage.setItem('crm_theme', mode);
    document.body.style.background = themes[mode].bg;
    document.body.style.margin = '0';
    document.body.style.padding = '0';
  }, [mode]);

  const toggleTheme = () => setMode(m => m === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme: themes[mode], mode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);