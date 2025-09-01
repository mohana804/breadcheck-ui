import React from 'react';

import { Flex, theme } from 'antd';

import { Text } from '@/components/custom/Typography';

const ConditionRenderer: React.FC<{
  combination?: string;
  title: string;
  object: string;
  operation: string;
  value: string;
  isGroup?: boolean;
}> = ({ combination, title, object, operation, value, isGroup }) => {
  const { token } = theme.useToken();

  return (
    <Flex>
      {combination && (
        <Text level={2} className="font-normal min-w-max mr-2" style={{ color: token.orange }}>
          {combination}
        </Text>
      )}
      {isGroup && (
        <Text level={2} className="font-normal min-w-max">
          (
        </Text>
      )}
      <Flex gap={8}>
        <Text level={2} className="font-normal min-w-max">
          {title}.{object}
        </Text>
        {/* {isGroup ? (
          <Text level={2} className="font-normal min-w-max">
            {title}.{object}
          </Text>
        ) : (
          <Text level={2} className="font-normal min-w-max">
            {object}
          </Text>
        )} */}

        <Text level={2} className="font-normal min-w-max" style={{ color: token.magenta }}>
          {operation}
        </Text>
        <Text level={2} className="font-normal" style={{ color: token.colorPrimary }}>
          {value}
        </Text>
      </Flex>
      {isGroup && (
        <Text level={2} className="font-normal min-w-max">
          )
        </Text>
      )}
    </Flex>
  );
};

export default ConditionRenderer;
