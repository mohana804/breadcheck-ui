import { THEME } from '.';

export const inputConfig = (theme: THEME) => ({
  colorBorder: 'transparent',
  activeBorderColor: 'transparent',
  hoverBorderColor: 'transparent',
  // colorErrorBorderHover: 'transparent',
  // colorWarningBorderHover: 'transparent',
  colorBgContainer: '#FFFFFF26',
  controlHeight: 32,
  controlHeightLG: 40,
  fontSizeIcon: 16,

  ...(theme === THEME.DARK ? {} : theme === THEME.LIGHT ? {} : {})
});

export const radioConfig = { borderRadiusLG: 6, borderRadiusSM: 6, dotSize: 9 };

export const datePickerConfig = { paddingInline: 12, paddingInlineSM: 8, controlHeight: 32, controlHeightLG: 40 };
export const timePickerConfig = { paddingInline: 12, paddingInlineSM: 8, controlHeight: 32, controlHeightLG: 40 };
export const formConfig = {
  verticalLabelPadding: '0 0 4px',
  itemMarginBottom: 0
};

export const checkboxConfig = (theme: THEME) => ({
  ...(theme === THEME.DARK ? { colorBorder: '#5555DC' } : {})
});
