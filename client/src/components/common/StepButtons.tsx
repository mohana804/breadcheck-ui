import React from 'react';

import { Flex } from 'antd';

import Button from '@/components/custom/Button';

type Props = {
  onBack?: () => any;
  onNext?: () => any;
  onCancel?: () => any;
  nextText?: string;
  loading?: boolean;
  disabled?: boolean;
  buttons?: React.ReactNode[];
};

const StepButtons: React.FC<Props> = ({ onBack, onNext, onCancel, buttons, nextText = 'Next', loading, disabled }) => {
  return (
    <Flex justify="space-between">
      <div>{onBack && <Button onClick={onBack}>Back</Button>}</div>
      <Flex gap={4} className="items-center">
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
        {buttons}
        {onNext && (
          <Button type="primary" onClick={onNext} loading={loading} disabled={disabled}>
            {nextText}
          </Button>
        )}
      </Flex>
    </Flex>
  );
};

export default StepButtons;
