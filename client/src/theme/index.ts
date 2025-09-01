import { theme as AntTheme, GlobalToken } from 'antd';

import { checkboxConfig, datePickerConfig, formConfig, inputConfig, radioConfig, timePickerConfig } from './entry';
import { modalConfig } from './feedback';
import { buttonConfig, typographyConfig } from './general';
import { breadcrumbConfig, menuConfig } from './navigation';
import variantsConfig from './variants';

/* eslint-disable */
export enum THEME {
  LIGHT = 'light',
  DARK = 'dark'
}
/* eslint-enable */

// Extend DefaultTheme to include 'antd' property
declare module 'styled-components' {
  export interface DefaultTheme {
    colorText?: string;
    mode: string;
    antd: GlobalToken & {
      mode: string;
      colorPrimaryBGHover: string;
      orange6: string;
      purple6: string;
      gold6: string;
      colorBackgroundBotChat: string;
      colorBgBase: string;
      colorBgGray: string;
      colorBorderBotChat: string;
      colorBorderSecondary: string;
      colorBoxShadowChat: string;
      colorError: string;
      colorErrorHover: string;
      colorErrorActive: string;
      colorErrorBgHover: string;
      colorErrorTextActive: string;
      colorErrorTextHover: string;
      colorErrorBg: string;
      colorErrorBorderHover: string;
      colorErrorBorder: string;
      colorErrorText: string;
      colorFloatButton: string;
      colorIcon: string;
      colorInfo: string;
      colorInfoText: string;
      colorSuccess: string;
      colorSuccessText: string;
      colorTextBase: string;
      colorTextBg: string;
      colorTextBtn: string;
      colorTextSecondary: string;
      colorBackground: string;
      colorBoxShadow: string;
      colorBoxShadowBotChat: string;
      colorBoxShadowInput: string;
      colorBoxShadowIconExpand: string;
      colorBgCard: string;
      colorBgContainer: string;
      colorBgElevated: string;
      colorBgIconExpandContainer: string;
      colorBgLayout: string;
      colorBorder: string;
      colorFillDisabled: string;
      colorMiniBagItem: string;
      colorMiniBagItemHover: string;
      colorMiniBagItemActive: string;
      colorMiniBagItemFocus: string;
      colorMiniBagItemActiveHover: string;
      colorOrange: string;
      colorOrangeBG: string;
      colorOrangeBGHover: string;
      colorPrimary: string;
      colorPrimaryBg: string;
      colorPrimaryBorder: string;
      colorPrimaryHover: string;
      colorSidebar: string;
      colorTextPlaceholder: string;
      colorTextHeading: string;
      colorText: string;
      colorTextLightSolid: string;
      colorTextLight: string;
      colorTextDescription: string;
      colorTextDisabled: string;
      colorWarning: string;
      colorWarningBg: string;
      colorWhite: string;
      paddingSM: string;
    };
  }
}

const createThemeToken = (theme: THEME) => {
  return {
    algorithm: theme.toLowerCase() === THEME.DARK ? AntTheme.darkAlgorithm : AntTheme.compactAlgorithm,
    token: variantsConfig(theme),
    components: {
      Menu: menuConfig,
      Form: formConfig,
      Modal: modalConfig,
      Input: inputConfig(theme),
      Select: inputConfig(theme),
      Radio: radioConfig,
      Button: buttonConfig(theme),
      Checkbox: checkboxConfig(theme),
      InputNumber: inputConfig(theme),
      Typography: typographyConfig,
      TimePicker: timePickerConfig,
      DatePicker: datePickerConfig,
      Breadcrumb: breadcrumbConfig,
      Collapse: {
        lineType: 'none',
        fontSize: 14,
        fontSizeIcon: 14
      },
      Steps: {
        colorSplit: 'rgba(5, 5, 5, 0.06)'
      },
      Message: {
        zIndexPopup: 10000000
      },
      Tag: {
        fontSizeSM: 12
      }
    }
  };
};

export default createThemeToken;
