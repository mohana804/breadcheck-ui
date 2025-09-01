import React, { useEffect } from 'react';

import { PercentageOutlined, SettingOutlined } from '@ant-design/icons';
import { ColumnApi } from 'ag-grid-community';
import { Button, Flex, Tag } from 'antd';
import { size } from 'lodash';
import styled from 'styled-components';

import { ILineItem } from '@/types/catalog';

import NumbericEdit from '../cpq/quote/NumbericEdit';
import { Text } from '../custom/Typography';

const FlexWrapper = styled(Flex)`
  width: 100%;

  .tag-row {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: center;
    justify-content: center;
    height: 74px;
    border-block: 1px solid ${(props) => props.theme.antd.colorBorder};
  }

  &.border-right,
  .border-right {
    border-right: 1px solid ${(props) => props.theme.antd.colorBorder};
  }

  .text-error,
  .text-primary {
    font-size: 14px;
  }
  .text-error {
    color: ${(props) => props.theme.antd.colorErrorText};
  }
  .text-primary {
    color: ${(props) => props.theme.antd.colorPrimary};
  }
`;

const tagColors = ['magenta', 'gold', 'purple', 'lime', 'blue', 'cyan'];

type Props = {
  gridColApi: ColumnApi;
  lineItem: ILineItem;
  expand: boolean;
  onClickConfig: (data: ILineItem) => any; //eslint-disable-line no-unused-vars
  onChangeQuantity: (productItem: ILineItem, tlItem: ILineItem, quantity: number) => any; //eslint-disable-line no-unused-vars
  onClickAdjustment: (data: ILineItem) => any; //eslint-disable-line no-unused-vars
};
const DimensionCellRenderer: React.FC<Props> = ({
  expand,
  lineItem,
  gridColApi,
  onClickConfig,
  onChangeQuantity,
  onClickAdjustment
}) => {
  const { dimensions } = lineItem;

  useEffect(() => {
    expand ? gridColApi?.autoSizeColumn('dimensions') : gridColApi?.resetColumnState();
  });

  if (!dimensions) return <FlexWrapper className="px-[18px]">-</FlexWrapper>;
  if (!expand) return <FlexWrapper className="px-[18px]">{size(dimensions)}</FlexWrapper>;

  return (
    <Flex>
      {dimensions.map((d, index) => (
        <FlexWrapper key={d.name} vertical className={index < dimensions.length - 1 ? 'border-right' : ''}>
          <div className="text-sm px-3 py-4">{d.name}</div>
          <Flex>
            <div className="w-[100px]">
              <div className="tag-row px-3">
                <Tag color="">Base Price</Tag>
              </div>
              <Flex className="px-3 py-4 items-center text-error">${lineItem.basePrice}</Flex>
            </div>

            {d.tlLineItems?.map((item, index) => (
              <div key={item.productName} className="w-[150px] flex-1">
                <div className="tag-row px-3">
                  <Tag color={tagColors[index]}>{item.locationName}</Tag>
                  <Flex gap={4}>
                    <Button
                      type="text"
                      shape="circle"
                      icon={<PercentageOutlined />}
                      onClick={() => onClickAdjustment(lineItem)}
                    />

                    <Button
                      type="text"
                      shape="circle"
                      icon={<SettingOutlined />}
                      onClick={() => onClickConfig(lineItem)}
                    />
                  </Flex>
                </div>
                <Flex vertical className="gap-2 px-3 py-4">
                  <Flex className="justify-between">
                    <Text level={2} className="text-primary">
                      Qty:
                    </Text>
                    <NumbericEdit
                      data={item}
                      changeQuantity={(tlItem, newQuantity) => onChangeQuantity(lineItem, tlItem, newQuantity)}
                    ></NumbericEdit>
                  </Flex>
                  <Flex className="justify-between">
                    <Text level={2} className="text-primary">
                      Net Price:
                    </Text>
                    <Text level={2}>${item.netPrice}</Text>
                  </Flex>
                </Flex>
              </div>
            ))}
          </Flex>
        </FlexWrapper>
      ))}
    </Flex>
  );
};

export default DimensionCellRenderer;
