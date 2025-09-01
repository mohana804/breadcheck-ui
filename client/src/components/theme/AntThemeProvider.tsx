'use client';

import React, { useContext } from 'react';

import { ConfigProvider } from 'antd';

import { ThemeContext } from '@/contexts/ThemeContext';
import createThemeToken from '@/theme';

const AntThemeProvider = ({ children }: React.PropsWithChildren) => {
  const { theme } = useContext(ThemeContext);

  return <ConfigProvider theme={createThemeToken(theme)}>{children}</ConfigProvider>;
};

export default AntThemeProvider;
