// PainPal Professional Theme
export const theme = {
  colors: {
    // Primary Brand Colors
    primary: {
      main: '#74AA9C',       // ChatGPT green
      light: '#8ABFB3',      // Link color
      dark: '#649A8D',       // Primary Hover
      gradient: 'linear-gradient(135deg, #74AA9C 0%, #649A8D 100%)',
    },
    
    // Secondary Colors
    secondary: {
      main: '#74AA9C',
      light: '#A7C8BE',
      dark: '#5E8C81',
    },
    
    // Status Colors
    status: {
      success: '#74AA9C',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#8ABFB3',
    },
    
    // Neutral Colors
    neutral: {
      white: '#E7E7E8',      // Text Primary
      gray50: '#1A1A1A',     // Surface
      gray100: '#1C1C1C',    // Input Bg / Assistant Bg
      gray200: '#2A2A2A',    // Border
      gray300: '#333333',    // Input Border
      gray400: '#7A7A7A',    // Text Muted
      gray500: '#7F7F7F',    // Input Placeholder
      gray600: '#A9A9AA',    // Text Secondary
      gray700: '#E7E7E8',    // Text Primary
      gray800: '#161616',    // User Message Bg
      gray900: '#0D0D0D',    // Background
      black: '#000000',
    },
    
    // Background Colors
    background: {
      primary: '#0D0D0D',    // Main Background
      secondary: '#1A1A1A',  // Surface
      tertiary: '#232323',   // Surface Hover
      dark: '#000000',
    },
    
    // Text Colors
    text: {
      primary: '#E7E7E8',
      secondary: '#A9A9AA',
      tertiary: '#7A7A7A',
      inverse: '#0D0D0D',
    },
    
    // Border Colors
    border: {
      light: '#2A2A2A',
      medium: '#333333',
      dark: '#1F1F1F',
    },
  },
  
  // Typography
  typography: {
    fontFamily: {
      primary: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      mono: '"Fira Code", "Courier New", monospace',
    },
    fontSize: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem',// 30px
      '4xl': '2.25rem', // 36px
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  
  // Spacing
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
  },
  
  // Border Radius
  borderRadius: {
    none: '0',
    sm: '0.25rem',   // 4px
    md: '0.375rem',  // 6px
    lg: '0.5rem',    // 8px
    xl: '0.75rem',   // 12px
    '2xl': '1rem',   // 16px
    full: '9999px',
  },
  
  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  },
  
  // Transitions
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '500ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
  
  // Z-index
  zIndex: {
    dropdown: 1000,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
    toast: 1080,
  },
};

export type Theme = typeof theme;

