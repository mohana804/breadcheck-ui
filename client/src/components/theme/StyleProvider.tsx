'use client';
import React from 'react';

import { theme as antdTheme } from 'antd';
import { ThemeProvider } from 'styled-components';

import useTheme from '@/hooks/useTheme';

const StyleProvider = ({ children }: React.PropsWithChildren) => {
  const { token } = antdTheme.useToken();
  const { theme } = useTheme();

  return <ThemeProvider theme={{ antd: token as any, mode: theme }}>{children}</ThemeProvider>;
};

export default StyleProvider;
