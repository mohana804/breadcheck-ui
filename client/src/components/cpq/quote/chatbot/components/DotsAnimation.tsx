import React from 'react';

import { Flex } from 'antd';

type Props = {
  token: any;
};

export const DotsAnimation: React.FC<Props> = ({ token }) => {
  return (
    <Flex
      align="center"
      className="h-[26px] p-2 rounded-lg gap-1"
      style={{ background: token.colorBoxShadow, boxShadow: token.colorBoxShadowChat }}
    >
      <div className="dot w-[8px] h-[8px] rounded-full" style={{ background: token.colorPrimary }}></div>
      <div
        className="dot w-[8px] h-[8px] rounded-full"
        style={{ animationDelay: '0.2s', background: token.colorPrimary }}
      ></div>
      <div
        className="dot w-[8px] h-[8px] rounded-full"
        style={{ animationDelay: '0.4s', background: token.colorPrimary }}
      ></div>
    </Flex>
  );
};
