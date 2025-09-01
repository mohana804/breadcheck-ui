'use client';

import React, { useContext } from 'react';

import { Card, Flex } from 'antd';
import { map } from 'lodash';

import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import { ReactFlowContext } from '@/contexts/ReactFlowContext';

import { modalStyle } from '../custom/ModalStyle';

type Props = {
  editedData: any;
  open: boolean;
  onClose: () => any;
  title: string;
};

const HistoryModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, open, onClose, title } = props;
  const { event, getStatusNode, currentNode, getHistoryNode, checkIfIsMetadata }: any = useContext(ReactFlowContext);

  const validateCalculationChar = (char: string) => {
    const allowedChars = '+-*/';

    return allowedChars.includes(char);
  };

  const expressionTag = map(editedData.formula, (item: any) => {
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

  const detailNode = () => {
    switch (title) {
      case 'Action':
        return (
          <ul className="pl-4">
            {editedData.fields?.map((item: any, index: number) => (
              <li key={index} className="text-left">
                <span>{editedData.actionType} </span>
                <span className="operator">{item.field?.label}</span>
                {editedData.actionType === 'Update' ? ' to ' : ' is '}
                <span className="value">{checkIfIsMetadata(event, item.value)}</span>
              </li>
            ))}
          </ul>
        );
      case 'Condition':
        return (
          <Flex className="inline" gap={5} style={{ textAlign: 'start' }} key={editedData.id}>
            {<span dangerouslySetInnerHTML={{ __html: expressionTag }} />}
          </Flex>
        );
      case 'Trigger':
        return (
          <span>
            {editedData.category} - {editedData.eventTopic}
          </span>
        );
    }
  };

  const getColorStatus = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { color: '#52c41a' };
      case 'FAILED':
        return { color: '#ff3d57' };
      case 'RUNNING':
        return { color: '#6161ff' };
      case 'ABORTED':
        return { color: '#ffca00' };
      case 'CANCELED':
        return { color: '#000000e0' };
    }
  };

  return (
    <Modal
      style={modalStyle}
      open={open}
      onCancel={onClose}
      title={title + ' Details'}
      footer={null}
      width={600}
      mask={false}
      maskClosable={true}
    >
      {title !== 'Trigger' && (
        <div className="text-left">
          <span>Name: </span>
          <span style={{ color: '#6161FF' }}>{editedData.displayName}</span>
        </div>
      )}
      {title === 'Action' && (
        <>
          <div className="text-left">
            <span>Type: </span>
            <span style={{ color: '#6161FF' }}>{editedData.actionType}</span>
          </div>
          <div className="text-left">
            <span>Object: </span>
            <span style={{ color: '#6161FF' }}>{editedData.object}</span>
          </div>
        </>
      )}
      <div className="text-left">
        <span>Status: </span>
        <span style={getColorStatus(getStatusNode(currentNode.id))}>{getStatusNode(currentNode.id)}</span>
      </div>
      <Card>
        <div className="text-left">
          <span>Details: </span>
          {detailNode()}
        </div>
        <div className="text-left">
          <span>Log: </span>
          <span style={{ color: '#FF3D57' }}>
            {getHistoryNode(currentNode.id)?.note !== '' ? getHistoryNode(currentNode.id)?.note : 'N/A'}
          </span>
        </div>
      </Card>
      <Flex justify="end" className="mt-3 w-full" gap={8}>
        <Button type="primary" htmlType="button" onClick={onClose}>
          Close
        </Button>
      </Flex>
    </Modal>
  );
};

export default HistoryModal;
