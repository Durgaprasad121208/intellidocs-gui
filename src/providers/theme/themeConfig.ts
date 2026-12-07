import { ThemeConfig, theme } from 'antd';

/**
 * Centralized Color Tokens & Ant Design Theme Configurations
 */
export const colorTokens = {
  primary: '#68aafe',
  primaryHover: '#85bbfd',
  primaryActive: '#458ff6',
  primaryLight: 'rgba(104, 170, 254, 0.12)',
  primaryDark: '#2563eb',

  info: '#0284c7',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  avatarBg: '#1e3a8a',

  dark: {
    bgBase: '#191c20',
    bgContainer: '#191c20',
    bgHeader: '#191c20',
    bgSidebar: '#191c20',
    bgSidebarActive: '#152438',
    bgElevated: '#191c20',
    border: '#272c34',
    borderSecondary: '#334155',
    textPrimary: '#f8fafc',
    textHeading: '#ffffff',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    textDisabled: '#475569',
  },

  light: {
    bgBase: '#f8fafc',
    bgContainer: '#ffffff',
    bgHeader: '#ffffff',
    bgSidebar: '#ffffff',
    bgSidebarActive: '#f1f5f9',
    bgElevated: '#ffffff',
    border: '#e2e8f0',
    borderSecondary: '#cbd5e1',
    textPrimary: '#0f172a',
    textHeading: '#0f172a',
    textSecondary: '#64748b',
    textMuted: '#94a3b8',
    textDisabled: '#cbd5e1',
  },

  typography: {
    fontFamily: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif`,
    codeFontFamily: `source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace`,
    fontSizeBase: 13,
  },
};

export const darkThemeConfig: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: colorTokens.primary,
    colorPrimaryHover: colorTokens.primaryHover,
    colorPrimaryActive: colorTokens.primaryActive,
    colorInfo: colorTokens.info,
    colorSuccess: colorTokens.success,
    colorWarning: colorTokens.warning,
    colorError: colorTokens.error,
    colorBgBase: colorTokens.dark.bgBase,
    colorBgContainer: colorTokens.dark.bgContainer,
    colorBgElevated: colorTokens.dark.bgElevated,
    colorBgLayout: colorTokens.dark.bgBase,
    colorBorder: colorTokens.dark.border,
    colorBorderSecondary: colorTokens.dark.borderSecondary,
    colorText: colorTokens.dark.textPrimary,
    colorTextHeading: colorTokens.dark.textHeading,
    colorTextSecondary: colorTokens.dark.textSecondary,
    colorTextDescription: colorTokens.dark.textMuted,
    colorTextDisabled: colorTokens.dark.textDisabled,
    fontSize: colorTokens.typography.fontSizeBase,
    borderRadius: 8,
    fontFamily: colorTokens.typography.fontFamily,
  },
  components: {
    Layout: {
      headerBg: colorTokens.dark.bgHeader,
      bodyBg: colorTokens.dark.bgBase,
      triggerBg: colorTokens.dark.bgSidebarActive,
      siderBg: colorTokens.dark.bgSidebar,
    },
    Button: {
      colorPrimary: colorTokens.primary,
      colorPrimaryHover: colorTokens.primaryHover,
      colorPrimaryActive: colorTokens.primaryActive,
      primaryColor: '#ffffff',
      borderRadius: 8,
      fontWeight: 500,
    },
    Card: {
      colorBgContainer: colorTokens.dark.bgContainer,
      colorBorderSecondary: colorTokens.dark.border,
    },
    Table: {
      colorBgContainer: colorTokens.dark.bgContainer,
      headerBg: colorTokens.dark.bgSidebarActive,
      rowHoverBg: colorTokens.dark.bgElevated,
      colorBorderSecondary: colorTokens.dark.border,
    },
  },
};

export const lightThemeConfig: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: colorTokens.primary,
    colorPrimaryHover: colorTokens.primaryHover,
    colorPrimaryActive: colorTokens.primaryActive,
    colorInfo: colorTokens.info,
    colorSuccess: colorTokens.success,
    colorWarning: colorTokens.warning,
    colorError: colorTokens.error,
    colorBgBase: colorTokens.light.bgBase,
    colorBgContainer: colorTokens.light.bgContainer,
    colorBgElevated: colorTokens.light.bgElevated,
    colorBgLayout: colorTokens.light.bgBase,
    colorBorder: colorTokens.light.border,
    colorBorderSecondary: colorTokens.light.borderSecondary,
    colorText: colorTokens.light.textPrimary,
    colorTextHeading: colorTokens.light.textHeading,
    colorTextSecondary: colorTokens.light.textSecondary,
    colorTextDescription: colorTokens.light.textMuted,
    colorTextDisabled: colorTokens.light.textDisabled,
    fontSize: colorTokens.typography.fontSizeBase,
    borderRadius: 8,
    fontFamily: colorTokens.typography.fontFamily,
  },
  components: {
    Layout: {
      headerBg: colorTokens.light.bgHeader,
      bodyBg: colorTokens.light.bgBase,
      triggerBg: colorTokens.light.bgSidebarActive,
      siderBg: colorTokens.light.bgSidebar,
    },
    Button: {
      colorPrimary: colorTokens.primary,
      colorPrimaryHover: colorTokens.primaryHover,
      colorPrimaryActive: colorTokens.primaryActive,
      primaryColor: '#ffffff',
      borderRadius: 8,
      fontWeight: 500,
    },
    Card: {
      colorBgContainer: colorTokens.light.bgContainer,
      colorBorderSecondary: colorTokens.light.border,
    },
    Table: {
      colorBgContainer: colorTokens.light.bgContainer,
      headerBg: '#f1f5f9',
      rowHoverBg: '#f8fafc',
      colorBorderSecondary: colorTokens.light.border,
    },
  },
};

export default darkThemeConfig;
