import { THEME } from './index';

const variantsConfig = (theme: THEME) => ({
  // for both theme
  colorError: '#ff3d57',
  colorErrorHover: '#ff6479',
  colorErrorActive: '#e8384f',
  colorErrorBgHover: '#ffc3cb',
  colorErrorTextActive: '#e8384f',
  colorErrorTextHover: '#ff6479',
  colorErrorBg: '#ffecee',
  colorErrorBorderHover: '#ff6479',
  colorErrorBorder: '#ff3d57',
  colorErrorText: '#ff3d57',
  colorFloatButton: '#6161FF99',
  colorBoxShadowIconExpand:
    '0px 9px 28px 8px var(--Opacity-Black-opacity-2, rgba(0, 0, 0, 0.02)), 0px 3px 6px -4px var(--Opacity-Black-opacity-8, rgba(0, 0, 0, 0.08)), 0px 6px 16px 0px var(--Opacity-Black-opacity-8, rgba(0, 0, 0, 0.08))',

  // for specific theme
  ...(theme === THEME.DARK
    ? {
        colorBgContainer: '#0F0F21',
        colorBackground: 'var(--Color-Neutral-Background-colorBgContainer, #080815E5)',
        colorPrimary: '#5555DC',
        colorPrimaryBorder: '#5555DC',
        colorInfo: '#5555DC',
        colorTextBase: '#ffffffe0',
        colorBgBase: '#000000E5',
        colorBgLayout: '#1f1f1f',
        colorPrimaryBg: '#1A192C',
        colorPrimaryBGHover: '#222145',
        colorTextSolid: '#000000',
        colorMiniBagItem: '#FFFFFF26',
        colorMiniBagItemHover: '#FFFFFF4F',
        colorIcon: '#FFFFFF73',
        colorTextBg: '#ffffff',
        colorTextBtn: '#000000',
        colorBoxShadow: '#FFFFFF0F',
        colorIconMiniBag: '#D87A16',
        colorBorder: '#434343',
        colorBoxShadowInput:
          '0px -0.5px 1px 0px var(--Opacity-White-white-45, rgba(0, 0, 0, 0.45)) inset, 0px -0.5px 1px 0px var(--Opacity-White-white-25, rgba(0, 0, 0, 0.25)) inset, 1px 1.5px 4px 0px var(--Opacity-Black-opacity-6, rgba(255, 255, 255, 0.06)) inset, 1px 1.5px 4px 0px var(--Opacity-Black-opacity-15, rgba(255, 255, 255, 0.15)) inset',
        colorBoxShadowChat:
          '0px 2px 4px 0px var(--Opacity-Black-opacity-2, rgba(255, 255, 255, 0.02)), 0px 1px 6px -1px var(--Opacity-Black-opacity-2, rgba(255, 255, 255, 0.02)), 0px 1px 2px 0px var(--Opacity-Black-opacity-4, rgba(255, 255, 255, 0.04))',
        colorBoxShadowBotChat:
          '0px 2px 4px 0px var(--Opacity-Black-opacity-2, rgba(255, 255, 255, 0.02)), 0px 1px 6px -1px var(--Opacity-Black-opacity-2, rgba(255, 255, 255, 0.02)), 0px 1px 2px 0px var(--Opacity-Black-opacity-4, rgba(255, 255, 255, 0.04))',
        colorBorderBotChat: '1px solid var(--Color-Neutral-Borders-colorBorderSecondary, #262626)',
        colorBackgroundBotChat: 'var(--Color-Neutral-Background-colorBgContainer, rgba(0, 0, 0, 0.90))',
        colorTextDescription: '#FFFFFF73',
        colorBgIconExpandContainer: '#000000E5',
        colorSidebar: 'linear-gradient(155.18deg, #000000 15.14%, #0F0F21 74.4%)',
        colorBgCard: '#FFFFFF05',
        colorSuccess: '#49AA19',
        colorWarning: '#dcaf03',
        colorWarningBg: '#2c2511',
        colorBgGray: '#FFFFFF0A'
      }
    : theme === THEME.LIGHT
      ? {
          colorBgContainer: '#ECEFF8',
          colorBackground: 'var(--Color-Neutral-Background-colorBgContainer, #FFFFFFE5)',
          colorPrimary: '#6161ff',
          colorPrimaryBg: '#EFEFFF',
          colorPrimaryBGHover: '#D9D9FF',
          colorPrimaryBorder: '#BBBBFF',
          colorOrange: '#FA8C16',
          colorOrangeBG: '#FFF7E6',
          colorOrangeBGHover: '#FFE7BA',
          colorInfo: '#6161ff',
          colorTextSolid: '#ffffff',
          colorMiniBagItem: '#FFFFFF',
          colorMiniBagItemHover: '#fff7e6',
          colorTextBg: '#000000',
          colorTextBtn: '#ffffff',
          colorBoxShadow: '#0000000F',
          colorBorder: '#d9d9d9',
          colorBoxShadowInput:
            '0px -0.5px 1px 0px var(--Opacity-White-white-45, rgba(255, 255, 255, 0.45)) inset, 0px -0.5px 1px 0px var(--Opacity-White-white-25, rgba(255, 255, 255, 0.25)) inset, 1px 1.5px 4px 0px var(--Opacity-Black-opacity-6, rgba(0, 0, 0, 0.06)) inset, 1px 1.5px 4px 0px var(--Opacity-Black-opacity-15, rgba(0, 0, 0, 0.15)) inset',
          colorBoxShadowChat:
            '0px 2px 4px 0px var(--Opacity-Black-opacity-2, rgba(0, 0, 0, 0.02)), 0px 1px 6px -1px var(--Opacity-Black-opacity-2, rgba(0, 0, 0, 0.02)), 0px 1px 2px 0px var(--Opacity-Black-opacity-4, rgba(0, 0, 0, 0.04))',
          colorBoxShadowBotChat:
            '0px 2px 4px 0px var(--Opacity-Black-opacity-2, rgba(0, 0, 0, 0.02)), 0px 1px 6px -1px var(--Opacity-Black-opacity-2, rgba(0, 0, 0, 0.02)), 0px 1px 2px 0px var(--Opacity-Black-opacity-4, rgba(0, 0, 0, 0.04))',
          colorBorderBotChat: '1px solid var(--Color-Neutral-Borders-colorBorderSecondary, #F0F0F0)',
          colorBackgroundBotChat: 'var(--Color-Neutral-Background-colorBgContainer, rgba(255, 255, 255, 0.90))',
          colorTextDescription: '#00000073',
          colorSidebar: 'linear-gradient(155.18deg, #FFFFFF 15.14%, #ECEFF8 74.4%)',
          colorBgCard: '#00000005',
          colorSuccess: '#52C41A',
          colorWarning: '#FFCA00',
          colorWarningBg: '#FFFAE6',
          colorBgGray: '#0000000A'
        }
      : {})
});

export default variantsConfig;
