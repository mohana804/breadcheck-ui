'use client';
import { FC } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { NodeProps } from 'reactflow';

import './style.css';

const AddNewNode: FC<NodeProps> = () => {
  return (
    <>
      <PlusOutlined className="node__start-icon" />
    </>
  );
};

export default AddNewNode;
