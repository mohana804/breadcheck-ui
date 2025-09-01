import React from 'react';

import { Flex, Skeleton, Tooltip, theme } from 'antd';
import { isEmpty } from 'lodash';
import Image from 'next/image';
import styled from 'styled-components';

import Checkbox from '../custom/Checkbox';
import { Text } from '../custom/Typography';

export const StyledItem = styled(Flex)<{ $status?: 'inprogress' | 'completed' }>`
  border-radius: 4px;
  align-items: center;
  justify-content: space-between;
  padding: 8px;
  background: ${(props) => (props.$status === 'inprogress' ? props.theme.antd.colorBgContainerDisabled : '')};

  button.options {
    opacity: 0 !important;
  }

  &.active,
  &:hover {
    cursor: pointer;
    background: ${(props) => (props.$status !== 'inprogress' ? props.theme.antd.colorPrimaryBg : '')};
  }
`;

export const StorageItem: React.FC<{
  item: string;
  type: 'sql' | 'cosmos';
  hideActions?: boolean;
  selected?: string[];
  analyzedList?: string[];
  onAction?: (action: string, item: string) => any; // eslint-disable-line
}> = ({ item, selected, analyzedList, type }) => {
  const { token }: any = theme.useToken();
  token.colorBgContainerDisabled;

  const getLabel = () => {
    switch (item) {
      case 'AIPriceListItem':
        return 'AI Price List Item';
      case 'account_ai':
        return 'Account';
      case 'contract_ai':
        return 'Contract';
      case 'lineitem_ai':
        return 'Line Item';
    }
  };

  const iconInfo = {
    sql: {
      src: '/chatbot/database-sql.svg',
      backgroundColor: token.magenta1
    },
    cosmos: {
      src: '/chatbot/database-comos.svg',
      backgroundColor: token.blue1
    }
  };

  return item ? (
    <Checkbox key={item} value={item} className="w-full mb-1" disabled={analyzedList && analyzedList.includes(item)}>
      <StyledItem
        className={`group ${(selected && selected.includes(item) && 'active') || (analyzedList && analyzedList.includes(item) && 'active')}`}
      >
        <Tooltip color="black" title={getLabel()}>
          <Flex gap={12} className="w-full">
            <div className="p-2 rounded" style={{ backgroundColor: iconInfo[type].backgroundColor }}>
              <Image alt="database" src={iconInfo[type].src} width={24} height={24} />
            </div>
            <Flex className="items-center justify-between">
              <Text level={2} ellipsis>
                {getLabel()}
              </Text>
            </Flex>
          </Flex>
        </Tooltip>
      </StyledItem>
    </Checkbox>
  ) : (
    <Text>File not found</Text>
  );
};

type Props = {
  itemsCosmos: any[];
  itemsSql: any[];
  loading?: boolean;
  selected?: string[];
  analyzedList?: string[];
  width?: number;
};

const QPilotItemStorage: React.FC<Props> = ({ itemsCosmos, itemsSql, loading, selected, analyzedList, width = 0 }) => {
  return loading ? (
    <Skeleton active />
  ) : (
    <div className={`${width < 500 ? 'flex flex-col' : 'grid grid-cols-2'} gap-1 w-full h-fit my-2 overflow-auto`}>
      {!isEmpty(itemsCosmos) &&
        itemsCosmos.map((item: any) => (
          <StorageItem key={item} item={item} type="cosmos" selected={selected} analyzedList={analyzedList} />
        ))}
      {!isEmpty(itemsSql) &&
        itemsSql.map((item: any) => (
          <StorageItem key={item} item={item} type="sql" selected={selected} analyzedList={analyzedList} />
        ))}
    </div>
  );
};

export default QPilotItemStorage;
