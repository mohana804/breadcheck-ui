import React from 'react';

import { CheckboxOptionType, Radio as AntRadio, RadioGroupProps, Row, Col } from 'antd';
import styled from 'styled-components';

export const Radio = styled(AntRadio)`
  flex: 1;

  .ant-radio-input:checked ~ .ant-radio-inner {
    background: transparent;
  }
  .ant-radio-input:checked ~ .ant-radio-inner::after {
    background: ${(props) => props.theme.antd.colorPrimary};
  }

  .ant-radio-input:active ~ .ant-radio-inner {
    outline: 2px solid ${(props) => props.theme.antd.colorPrimaryBorder};
  }
`;
type Props = RadioGroupProps & {
  span?: number;
};

const RadioGroup: React.FC<Props> = ({ ...props }) => {
  const { span, options, ...rest } = props;

  return (
    <AntRadio.Group {...rest}>
      <Row gutter={[8, 8]}>
        {options?.map((op) => (
          <Col key={Math.random().toString()} span={span ?? undefined}>
            <Radio disabled={(op as CheckboxOptionType).disabled} value={(op as CheckboxOptionType).value}>
              {(op as CheckboxOptionType).label}
            </Radio>
          </Col>
        ))}
      </Row>
    </AntRadio.Group>
  );
};

export default RadioGroup;
