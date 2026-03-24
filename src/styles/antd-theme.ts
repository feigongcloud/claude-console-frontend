/**
 * Ant Design Theme Configuration
 * Financial Terminal aesthetic with light theme
 */

export const antdTheme = {
  token: {
    // Color Palette
    colorPrimary: '#3b82f6',       // Blue accent
    colorSuccess: '#10b981',       // Green
    colorWarning: '#f59e0b',       // Amber
    colorError: '#ef4444',         // Red
    colorInfo: '#3b82f6',          // Blue

    // Background Colors
    colorBgBase: '#ffffff',        // White
    colorBgContainer: '#ffffff',   // White
    colorBgElevated: '#ffffff',    // White
    colorBgLayout: '#f5f7fa',      // Light gray
    colorBgSpotlight: '#f0f3f7',   // Hover states

    // Border Colors
    colorBorder: '#e5e7eb',        // Light gray border
    colorBorderSecondary: '#f3f4f6', // Very light gray

    // Text Colors
    colorText: '#1f2937',          // Dark gray text
    colorTextSecondary: '#6b7280', // Medium gray
    colorTextTertiary: '#9ca3af',  // Light gray
    colorTextDisabled: '#d1d5db',  // Very light gray

    // Typography
    fontFamily: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    fontSize: 14,
    fontSizeHeading1: 36,
    fontSizeHeading2: 28,
    fontSizeHeading3: 20,
    fontSizeHeading4: 16,
    fontSizeHeading5: 14,

    // Border Radius
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,

    // Spacing
    padding: 16,
    paddingLG: 24,
    paddingMD: 16,
    paddingSM: 12,
    paddingXS: 8,
    paddingXXS: 4,

    margin: 16,
    marginLG: 24,
    marginMD: 16,
    marginSM: 12,
    marginXS: 8,
    marginXXS: 4,

    // Shadows
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    boxShadowSecondary: '0 4px 6px rgba(0, 0, 0, 0.07)',

    // Line Height
    lineHeight: 1.5,
    lineHeightHeading1: 1.3,
    lineHeightHeading2: 1.3,
    lineHeightHeading3: 1.3,
    lineHeightHeading4: 1.3,
    lineHeightHeading5: 1.3,

    // Control heights
    controlHeight: 32,
    controlHeightLG: 40,
    controlHeightSM: 24,
  },

  components: {
    // Table
    Table: {
      headerBg: '#fafbfc',
      headerColor: '#1f2937',
      rowHoverBg: '#f0f3f7',
      cellPaddingBlock: 12,
      cellPaddingInline: 16,
      fontFamily: '"IBM Plex Mono", monospace', // Monospace for data
      borderColor: '#e5e7eb',
    },

    // Button
    Button: {
      primaryColor: '#ffffff',
      primaryShadow: '0 0 12px rgba(59, 130, 246, 0.25)',
      defaultBorderColor: '#e5e7eb',
      defaultColor: '#1f2937',
      defaultBg: '#ffffff',
      defaultHoverBg: '#f0f3f7',
      defaultHoverBorderColor: '#3b82f6',
      fontWeight: 500,
    },

    // Input
    Input: {
      activeBorderColor: '#3b82f6',
      activeShadow: '0 0 0 2px rgba(59, 130, 246, 0.1)',
      hoverBorderColor: '#3b82f6',
      colorBgContainer: '#ffffff',
      colorBorder: '#e5e7eb',
      colorText: '#1f2937',
      colorTextPlaceholder: '#9ca3af',
      fontFamily: '"IBM Plex Sans", -apple-system, sans-serif',
    },

    // Select
    Select: {
      colorBgContainer: '#ffffff',
      colorBorder: '#e5e7eb',
      colorText: '#1f2937',
      optionSelectedBg: '#f0f3f7',
      optionActiveBg: '#f0f3f7',
    },

    // Modal
    Modal: {
      contentBg: '#ffffff',
      headerBg: '#fafbfc',
      titleColor: '#1f2937',
      titleFontSize: 20,
    },

    // Card
    Card: {
      colorBgContainer: '#ffffff',
      colorBorderSecondary: '#e5e7eb',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
    },

    // Menu
    Menu: {
      itemBg: '#ffffff',
      itemColor: '#6b7280',
      itemHoverBg: '#f0f3f7',
      itemHoverColor: '#1f2937',
      itemSelectedBg: '#f0f3f7',
      itemSelectedColor: '#3b82f6',
      itemActiveBg: '#f0f3f7',
      iconSize: 16,
      fontSize: 14,
      fontFamily: '"IBM Plex Sans", sans-serif',
    },

    // Layout
    Layout: {
      headerBg: '#ffffff',
      siderBg: '#ffffff',
      bodyBg: '#f5f7fa',
      headerHeight: 64,
      headerPadding: '0 24px',
      footerBg: '#ffffff',
    },

    // Form
    Form: {
      labelColor: '#6b7280',
      labelFontSize: 13,
      verticalLabelPadding: '0 0 8px',
    },

    // Badge
    Badge: {
      colorError: '#ef4444',
      colorSuccess: '#10b981',
    },

    // Tag
    Tag: {
      defaultBg: '#f0f3f7',
      defaultColor: '#6b7280',
      fontFamily: '"IBM Plex Mono", monospace',
      fontSize: 12,
    },

    // Tooltip
    Tooltip: {
      colorBgSpotlight: '#1f2937',
      colorTextLightSolid: '#ffffff',
    },

    // Pagination
    Pagination: {
      itemBg: '#ffffff',
      itemActiveBg: '#3b82f6',
      itemLinkBg: '#ffffff',
      colorPrimary: '#3b82f6',
      colorPrimaryHover: '#3b82f6',
    },

    // Message
    Message: {
      contentBg: '#ffffff',
      contentPadding: '10px 16px',
    },

    // Notification
    Notification: {
      colorBgElevated: '#ffffff',
      colorText: '#1f2937',
      colorTextHeading: '#1f2937',
    },

    // Drawer
    Drawer: {
      colorBgElevated: '#ffffff',
      colorBgMask: 'rgba(0, 0, 0, 0.45)',
    },

    // Dropdown
    Dropdown: {
      colorBgElevated: '#ffffff',
      colorText: '#1f2937',
      controlItemBgHover: '#f0f3f7',
      controlItemBgActive: '#f0f3f7',
    },

    // Tabs
    Tabs: {
      itemColor: '#6b7280',
      itemSelectedColor: '#3b82f6',
      itemHoverColor: '#1f2937',
      inkBarColor: '#3b82f6',
      titleFontSize: 14,
    },

    // Progress
    Progress: {
      defaultColor: '#3b82f6',
      remainingColor: '#e5e7eb',
    },

    // Switch
    Switch: {
      colorPrimary: '#3b82f6',
      colorTextQuaternary: '#e5e7eb',
    },

    // Checkbox & Radio
    Checkbox: {
      colorBgContainer: '#ffffff',
      colorBorder: '#e5e7eb',
      colorPrimary: '#3b82f6',
    },

    Radio: {
      colorBgContainer: '#ffffff',
      colorBorder: '#e5e7eb',
      colorPrimary: '#3b82f6',
    },
  },
};
