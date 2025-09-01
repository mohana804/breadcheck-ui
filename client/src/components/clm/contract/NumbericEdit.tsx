import React, { useState } from 'react';

import { MinusSquareFilled, PlusSquareFilled } from '@ant-design/icons';
import { Flex } from 'antd';
import styled from 'styled-components';

type Props = {
  data: any;
  changeQuantity: (data: any, quantity: number) => any; // eslint-disable-line
};
const QuantityIcon = styled('div')`
  font-size: 18px;
  cursor: pointer;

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
      <Flex className="w-5 justify-center items-center">{quantity}</Flex>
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
