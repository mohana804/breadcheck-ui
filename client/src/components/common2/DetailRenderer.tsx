import React from 'react';

import { Flex } from 'antd';
import { last, startCase } from 'lodash';

import { IMetadataV2 } from '@/types/metadata';

import { groupFieldsBySpan } from './form/util';
import { Text } from '../custom/Typography';
import { mapCellRenderer } from './table/helper';

export type DetailRendererProps = {
  data: any;
  span?: number;
  metadata: IMetadataV2[];
};
export const DetailRenderer: React.FC<DetailRendererProps> = ({ span, data, metadata }) => {
  const groupedItems = groupFieldsBySpan(metadata, span ?? 12);

  return (
    <Flex vertical gap={2}>
      {groupedItems.map((group) => (
        <Flex key={`detail-renderer-row-${Math.random()}`} className="bg-[#f5f5f5] items-stretch min-h-[60px] p-4">
          {group.map((item: IMetadataV2) => (
            <Flex
              key={`detail-renderer-item-${Math.random()}`}
              vertical
              className="pr-4"
              style={{ width: `calc(100%/${groupedItems[0].length})` }}
            >
              <Text level={1} className="node-description">
                {item.label ?? startCase(typeof item.name === 'string' ? item.name : (last(item.name) as string))}
              </Text>
              <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', paddingTop: '8px' }}>
                {mapCellRenderer({ value: data[String(item.name)] } as any, item)}
              </div>
            </Flex>
          ))}
        </Flex>
      ))}
    </Flex>
  );
};
