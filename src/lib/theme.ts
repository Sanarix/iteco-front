export const theme = {
  colors: {
    pageBg: "#eef1f5",
    surface: "#ffffff",
    border: "#e4e8ed",
    text: "#1a1d21",
    textSecondary: "#6b7280",
    textMuted: "#9ca3af",
    primary: "#f5a623",
    primaryHover: "#e89610",
    price: "#111827",
    vat: "#9ca3af",
    accentBlue: "#3b82f6",
  },
  radius: {
    sm: "6px",
    md: "10px",
    lg: "12px",
  },
  shadow: {
    card: "0 1px 3px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.04)",
  },
  font: {
    family:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
} as const;

export type AppTheme = typeof theme;
