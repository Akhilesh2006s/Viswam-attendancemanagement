export const adminTheme = {
  colors: {
    primary: '#1E3A8A',
    primaryLight: '#EFF6FF',
    secondary: '#0F766E',
    background: '#FFFFFF',
    screenBg: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    text: '#0F172A',
    textMuted: '#64748B',
    success: '#059669',
    error: '#DC2626',
    warning: '#D97706',
    headerBg: '#FFFFFF',
    headerText: '#0F172A',
    tabActive: '#1E3A8A',
    tabInactive: '#94A3B8',
  },
  radius: { sm: 8, md: 12, lg: 16, xl: 20 },
  shadow: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
};

export const cardStyle = {
  backgroundColor: '#FFFFFF',
  borderRadius: adminTheme.radius.lg,
  borderWidth: 1,
  borderColor: adminTheme.colors.border,
  ...adminTheme.shadow,
};
