'use client';
import { useContext } from 'react';

import { Flex, theme } from 'antd';
import { map } from 'lodash';

import './style.css';
import { Text } from '@/components/custom/Typography';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';

const TagComponent = ({ data }: any) => {
  const { token }: any = theme.useToken();
  const { event, checkIfIsMetadata }: any = useContext(ReactFlowContext);

  const validateCalculationChar = (char: string) => {
    const allowedChars = '+-*/';

    return allowedChars.includes(char);
  };

  switch (data?.data?.typeNode) {
    case 'Loop':
      return <Text className="node-description">{data.data.inputList}</Text>;

    case 'ConditionSetup':
      return (
        <Flex gap={5} key={data.id}>
          <span>{data.data.expression}</span>
          <span style={{ color: token.colorPink }}>{data.data.condition}</span>
          <span style={{ color: token.colorPrimary }}>{data.data.comparisonValue}</span>
        </Flex>
      );
    case 'Action':
      return data.data.fields.map((item: any, index: number) => (
        <div key={data.id + index} className="text-left">
          <span>{data.data.actionType} </span>
          <span className="operator">{item.field?.label}</span>
          {data.data.actionType === 'Update' ? ' to ' : ' is '}
          <span className="value">{checkIfIsMetadata(event, item.value)}</span>
        </div>
      ));
    case 'If':
      // eslint-disable-next-line no-case-declarations
      const expressionTag = map(data.data?.formula, (item: any) => {
        if (item.value) {
          if (item.value === '(' || item.value === ')' || validateCalculationChar(item.value)) {
            return `<span class="bracket">${item.value}</span>`;
          } else {
            switch (item.value.split('#')[0]) {
              case 'metadata':
                return `<span class="${item.value.split('#')[0]}">${item.label}</span>`;
              case 'operator':
                return `<span class="${item.value.split('#')[0]}">${item.label}</span>`;
              case 'next':
                return `<span class="${item.value.split('#')[0]}">${item.label}</span>`;
              default:
                return `<span class="value">${item.label || item.value}</span>`;
            }
          }
        } else {
          return `<span class=${
            item === '(' || item === ')' || validateCalculationChar(item) ? 'bracket' : 'value'
          }>${item}</span>`;
        }
      }).join(' ');
      return (
        <Flex gap={5} style={{ textAlign: 'start' }} key={data.id}>
          {<span dangerouslySetInnerHTML={{ __html: expressionTag }} />}
        </Flex>
      );
  }
};

export default TagComponent;
