import React from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';

interface FormListActionTemplateProps {
  // eslint-disable-next-line no-unused-vars
  add: (defaultValue?: any) => void;
  displayRemove?: boolean;
  field: {
    name: number;
  };
  formFields: Array<any>;
  index: number;
  // eslint-disable-next-line no-unused-vars
  remove: (name: number) => void;
  hasDefaultValue?: boolean;
  defaultValue?: any;
}

const formListActionsStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: '8px'
};

const FormListActionTemplate: React.FC<FormListActionTemplateProps> = ({
  add,
  displayRemove = true,
  field,
  formFields,
  remove,
  hasDefaultValue = false,
  defaultValue = null
}) => {
  return (
    <div style={formListActionsStyle}>
      <Tooltip color="black" title="Add Entry">
        <Button
          type="text"
          icon={<PlusCircleOutlined style={{ fontSize: '20px' }} />}
          onClick={() => (hasDefaultValue ? add(defaultValue) : add())}
        />
      </Tooltip>
      {displayRemove && (
        <Tooltip color="black" title="Delete Entry">
          <Button
            type="text"
            icon={<DeleteOutlined style={{ fontSize: '20px' }} />}
            disabled={formFields?.length === 1}
            onClick={() => remove(field.name)}
          />
        </Tooltip>
      )}
    </div>
  );
};

export default FormListActionTemplate;
