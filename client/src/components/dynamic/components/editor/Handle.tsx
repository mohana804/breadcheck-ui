import { forwardRef, useEffect, useState } from 'react';

import { DeleteOutlined, EditOutlined, HolderOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import styled from 'styled-components';

import { Action } from './Action';

const StyledHandle = styled(Flex)`
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  background: ${(props) => props.theme.antd.colorPrimaryBg};
`;

type Props = {
  isEditing?: boolean;
  className?: string;
  onDuplicate?: () => any;
  onEdit?: (props: any) => any; // eslint-disable-line
  onRemove?: () => any;
};

// eslint-disable-next-line react/display-name
export const Handle = forwardRef<HTMLButtonElement, Props>((props, ref) => {
  const { className, onDuplicate, onEdit, onRemove } = props;
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) {
      return;
    }

    document.body.style.cursor = 'grabbing';

    return () => {
      document.body.style.cursor = '';
    };
  }, [isDragging]);

  return (
    <StyledHandle className={`w-fit rounded-lg styled-handle mb-1 ${className}`} align="center">
      <Action
        ref={ref}
        cursor="grab"
        data-cypress="draggable-handle"
        {...props}
        className="p-1 rounded-r-none"
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
      >
        <HolderOutlined />
      </Action>
      {onDuplicate && (
        <Action ref={ref} onClick={onDuplicate} className="p-1 rounded-l-none">
          <PlusCircleOutlined />
        </Action>
      )}
      {onEdit && (
        <Action ref={ref} onClick={() => onEdit(props)} className="p-1 rounded-l-none">
          <EditOutlined />
        </Action>
      )}
      {onRemove && (
        <Action ref={ref} onClick={onRemove} className="p-1 rounded-l-none">
          <DeleteOutlined />
        </Action>
      )}
    </StyledHandle>
  );
});
