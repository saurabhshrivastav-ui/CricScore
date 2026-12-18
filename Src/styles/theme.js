import { useWindowDimensions, Platform, PixelRatio } from "react-native";

// Modern Design Tokens (Mobile-First with responsive scaling)
export const THEME = {
  colors: {
    // Primary Palette
    primary: "#1e40af",
    primaryDark: "#1e3a8a",
    primaryLight: "#60a5fa",
    primaryGhost: "#dbeafe",

    // Action Colors
    cta: "#2563eb",
    ctaHover: "#1d4ed8",

    // Semantic Colors
    success: "#059669",
    successLight: "#d1fae5",
    warn: "#d97706",
    warnLight: "#fef3c7",
    danger: "#dc2626",
    dangerLight: "#fee2e2",

    // Neutral Palette
    text: "#0f172a",
    textSecondary: "#475569",
    textMuted: "#64748b",
    textLight: "#94a3b8",

    // Backgrounds
    bg: "#f8fafc",
    bgAlt: "#f1f5f9",
    surface: "#ffffff",
    surfaceAlt: "#f8fafc",
    surfaceHover: "#f1f5f9",

    // Borders
    border: "#e2e8f0",
    borderLight: "#f1f5f9",
    borderDark: "#cbd5e1",

    // Special
    overlay: "rgba(15, 23, 42, 0.6)",
    shadow: "#0f172a",
  },

  // Spacing scale (4px base)
  space: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    "3xl": 32,
    "4xl": 40,
    "5xl": 48,
  },

  // Border radius
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    full: 9999,
  },

  // Font sizes
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    "4xl": 32,
    "5xl": 40,
    "6xl": 48,
  },

  // Font weights
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extrabold: "800",
  },

  // Shadows
  shadows: {
    sm: {
      shadowColor: "#0f172a",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: "#0f172a",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    lg: {
      shadowColor: "#0f172a",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 6,
    },
    xl: {
      shadowColor: "#0f172a",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 24,
      elevation: 10,
    },
  },

  // Animation durations
  animation: {
    fast: 150,
    normal: 250,
    slow: 350,
  },
};

// Breakpoints
const BREAKPOINTS = {
  sm: 360, // Small phones
  md: 480, // Large phones
  lg: 768, // Tablets
  xl: 1024, // Small laptops/desktops
  "2xl": 1280, // Large desktops
};

// Responsive helper hook
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const fontScale = PixelRatio.getFontScale();

  // Device type detection
  const isSmallPhone = width < BREAKPOINTS.sm;
  const isPhone = width < BREAKPOINTS.lg;
  const isTablet = width >= BREAKPOINTS.lg && width < BREAKPOINTS.xl;
  const isDesktop = width >= BREAKPOINTS.xl;
  const isLargeDesktop = width >= BREAKPOINTS["2xl"];

  // Orientation
  const isLandscape = width > height;

  // Dynamic scale factors
  const getScale = () => {
    if (isLargeDesktop) return 1.25;
    if (isDesktop) return 1.15;
    if (isTablet) return 1.08;
    if (isSmallPhone) return 0.9;
    return 1;
  };

  const scale = getScale();

  // Responsive value helper
  const responsive = (mobile, tablet = mobile, desktop = tablet) => {
    if (isDesktop) return desktop;
    if (isTablet) return tablet;
    return mobile;
  };

  // Dynamic spacing helper
  const spacing = (base) => Math.round(base * scale);

  // Dynamic font size helper
  const fontSize = (base) => Math.round(base * scale);

  // Container width helper
  const containerWidth = () => {
    if (isLargeDesktop) return Math.min(width * 0.7, 1200);
    if (isDesktop) return Math.min(width * 0.8, 1000);
    if (isTablet) return Math.min(width * 0.9, 800);
    return width;
  };

  return {
    width,
    height,
    scale,
    fontScale,
    isSmallPhone,
    isPhone,
    isTablet,
    isDesktop,
    isLargeDesktop,
    isLandscape,
    responsive,
    spacing,
    fontSize,
    containerWidth,
    platform: Platform.OS,
  };
}

export default THEME;
