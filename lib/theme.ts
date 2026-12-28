export const theme = {
  colors: {
    bg: "#09090f",
    bgSecondary: "#11111b",
    surface: "#181826",
    surfaceHover: "#222236",
    border: "rgba(255, 255, 255, 0.08)",
    borderHover: "rgba(139, 92, 246, 0.5)",
    text: "#f4f4f8",
    textMuted: "#9ea0b8",
    textDim: "#6c6f89",
    primary: "#8b5cf6",
    primaryHover: "#7c3aed",
    accent: "#ec4899",
    success: "#10b981",
    warning: "#f59e0b",
    danger: "#ef4444",
    gradient: "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)",
  },
  radii: {
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
    full: "9999px",
  },
  shadows: {
    card: "0 10px 30px rgba(0, 0, 0, 0.35)",
    glow: "0 0 28px rgba(139, 92, 246, 0.35)",
  },
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
  },
} as const;

export type AppTheme = typeof theme;
