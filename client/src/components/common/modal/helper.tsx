import { Flex, Tooltip } from 'antd';

import TitleDivider from './TitleDivider';

export const generateModalTitle = (titles: string[]) => {
  const cloneTitle = [...titles];
  const lastTitle = cloneTitle.pop();

  return (
    <Flex align="center">
      {cloneTitle.map((t) => (
        <Flex key={t} align="center">
          <Tooltip title={t}>{t}</Tooltip> <TitleDivider type="vertical" />
        </Flex>
      ))}
      <Tooltip title={lastTitle}>{lastTitle}</Tooltip>
    </Flex>
  );
};
