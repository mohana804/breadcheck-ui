import React, { useState } from 'react';

import { MinusSquareFilled, PlusSquareFilled } from '@ant-design/icons';
import { Flex } from 'antd';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';

type Props = {
  data: any;
  changeQuantity: (data: any, quantity: number) => any; // eslint-disable-line
};
const QuantityIcon = styled('div')`
  display: flex;
  align-items: center;
  font-size: 18px;
  cursor: pointer;
  line-height: 0;

  svg {
    color: ${(props) => props.theme.antd.colorIcon};
  }
`;

const NumbericEdit: React.FC<Props> = ({ ...props }) => {
  const [quantity, setQuantity] = useState<number>(props.data?.quantity || 0);
  return (
    <Flex gap={8}>
      <QuantityIcon
        onClick={() => {
          if (quantity) {
            setQuantity((pre) => {
              props.changeQuantity(props.data, pre - 1);
              return pre - 1;
            });
          }
        }}
      >
        <MinusSquareFilled />
      </QuantityIcon>
      <Text className="w-5 justify-center items-center text-center">{quantity}</Text>
      <QuantityIcon
        onClick={() => {
          setQuantity((pre) => {
            props.changeQuantity(props.data, pre + 1);
            return pre + 1;
          });
        }}
      >
        <PlusSquareFilled />
      </QuantityIcon>
    </Flex>
  );
};

export default NumbericEdit;
