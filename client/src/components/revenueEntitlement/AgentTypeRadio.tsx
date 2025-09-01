import React from 'react';

import { CheckCircleFilled, TagsFilled } from '@ant-design/icons';
import { Radio, theme } from 'antd';

import { Text, Title } from '../custom/Typography';

const agentTypeMapContent: Record<string, { title: string; desc: string; name: string }> = {
  flatFee: {
    title: 'Conversational Agent',
    desc: 'General purpose AI for customer interactions',
    name: 'Flat Fee Pricing'
  },
  activityBased: {
    title: 'Analytics Agent',
    desc: 'Data processing and insights generation',
    name: 'Activity Based Pricing'
  },
  tiered: {
    title: 'Conversational Agent',
    desc: 'General purpose AI for customer interactions',
    name: 'Tiered Pricing'
  }
};

export type AgentTypeRadioProps = {
  type: string;
  checked?: boolean;
  // eslint-disable-next-line no-unused-vars
  onCheck: (type: string) => void;
};
export const AgentTypeRadio: React.FC<AgentTypeRadioProps> = ({ checked, type, onCheck }) => {
  const { token } = theme.useToken();
  const content = agentTypeMapContent[type];

  // STATES
  // QUERIES
  // EFFECTS
  // METHODS

  return (
    <div
      className="rounded-lg p-4 size-full cursor-pointer"
      style={{ border: '2px solid', borderColor: checked ? token.colorPrimaryActive : token.colorBorder }}
      onClick={() => onCheck(type)}
    >
      <div className="size-full flex justify-between gap-2 items-start">
        <div className="h-full flex flex-col">
          <Title className="font-bold">{content.title}</Title>
          <Text level={2} className="text-neutral-600 flex-1 mb-2">
            {content.desc}
          </Text>
          <div></div>
          <Text level={2}>
            <TagsFilled className="mr-2" />
            {content.name}
          </Text>
        </div>
        {checked ? <CheckCircleFilled className="text-[18px] text-primary-light" /> : <Radio disabled />}
      </div>
    </div>
  );
};
