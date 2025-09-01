'use client';
import React from 'react';

import { theme } from 'antd';

import useAppSelector from '@/hooks/useAppSelector';

import { Text } from '../custom/Typography';

const DynamicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token }: any = theme.useToken();

  const dataGeneral: any = useAppSelector((state) => state.dynamic.dataGeneral);

  return (
    <>
      <div style={{ overflow: 'hidden', height: '100%' }}>
        {!dataGeneral.hidePageTitle && (
          <div className={`w-full mb-4 ${dataGeneral.alignment}`}>
            <Text
              style={{ fontSize: 24, fontWeight: 400, color: token.colorPrimary }}
              className={`${dataGeneral.typography}`}
            >
              {dataGeneral.title}
            </Text>
          </div>
        )}
        <div style={{ height: `calc(100% - 52px)` }}>{children}</div>
      </div>
    </>
  );
};

export default DynamicLayout;
