'use client';

import React, { useState, useEffect } from 'react';

import { Button, Flex, Modal, Tag, theme, Input, Select, DatePicker, Typography, message } from 'antd';
import dayjs from 'dayjs';
import { isEqual } from 'lodash';

import { Text } from '@/components/custom/Typography';

const { Title } = Typography;

interface Obligation {
  id?: string;
  name?: string;
  description?: string;
  status?: string;
  ownerName?: string;
  frequency?: string;
  dueDate?: string | number | null;
  contractName?: string;
  type?: string;
  createdBy?: string;
  createdDate?: string | number | undefined;
  contractId?: string;
  documentId?: string;
}

interface ObligationDetailModalProps {
  open: boolean;
  obligation: Obligation;
  onCancel: () => void;
  // eslint-disable-next-line
  // eslint-disable-next-line no-unused-vars
  onSave?: (obligation: Partial<Obligation>) => void;
  // eslint-disable-next-line
  onDelete?: (obligation: Obligation) => void;
  mode: 'view' | 'edit' | 'create';
}

const formatDate = (date: string | number | null | undefined): string => {
  if (!date || date === '(none)') return '-';
  const parsedDate = new Date(date);
  return parsedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Add this helper function to format frequency values for display
const formatFrequency = (frequency: string | number | null | undefined): string => {
  if (!frequency) return '-';

  const frequencyStr = String(frequency);
  const frequencyMap: { [key: string]: string } = {
    'one-time': 'One-Time',
    recurring: 'Recurring',
    'as-needed': 'As Needed'
  };

  return frequencyMap[frequencyStr] || frequencyStr;
};

const ObligationDetailModal: React.FC<ObligationDetailModalProps> = ({
  open,
  obligation,
  onCancel,
  onSave,
  onDelete,
  mode
}) => {
  const { token: themeToken } = theme.useToken();
  const [editObligation, setEditObligation] = useState<Obligation>(obligation);
  const [changedFields, setChangedFields] = useState<Partial<Obligation>>({});
  const [isChanged, setIsChanged] = useState(false);

  // Initialize state for create mode
  useEffect(() => {
    if (mode === 'create') {
      const initialObligation: Obligation = {
        name: '',
        description: '',
        status: 'Draft',
        ownerName: '',
        frequency: 'one-time',
        dueDate: null,
        contractName: obligation.contractName || '',
        contractId: obligation.contractId || '',
        documentId: obligation.documentId || '',
        type: '',
        createdBy: '',
        createdDate: Date.now()
      };
      setEditObligation(initialObligation);
      setChangedFields({
        contractId: obligation.contractId,
        contractName: obligation.contractName,
        documentId: obligation.documentId
      });
    } else {
      setEditObligation(obligation);
      setChangedFields({ id: obligation.id, contractId: obligation.contractId });
    }
    setIsChanged(false);
  }, [obligation, mode]);

  const handleInputChange = (field: keyof Obligation, value: any) => {
    setEditObligation((prev) => {
      let newValue;
      if (field === 'dueDate' || field === 'createdDate') {
        newValue = value ? dayjs(value).toISOString() : null; // Use ISO string for consistency
      } else {
        newValue = value;
      }
      const newObligation = { ...prev, [field]: newValue };
      setChangedFields((prev) => ({
        ...prev,
        [field]: newValue
      }));

      // In create mode, enable Save only if required fields are filled
      if (mode === 'create') {
        setIsChanged(!!newObligation.name && !!newObligation.contractId);
      } else {
        // In edit mode, check if the obligation has changed from the original
        setIsChanged(!isEqual(newObligation, obligation));
      }

      return newObligation;
    });
  };

  const handleSave = () => {
    if (!editObligation.name || !editObligation.contractId) {
      message.error('Enter required fields');
      return;
    }

    if (onSave && isChanged) {
      const payload: Partial<Obligation> = {
        ...changedFields,
        id: mode === 'create' ? undefined : changedFields.id,
        contractId: editObligation.contractId,
        contractName: editObligation.contractName || editObligation.name,
        documentId: editObligation.documentId || undefined,
        type: editObligation.type || editObligation.name,
        createdBy: editObligation.createdBy || 'system',
        createdDate: editObligation.createdDate || Date.now(),
        dueDate: changedFields.dueDate
      };
      onSave(payload);
    }
    onCancel();
  };
  // eslint-disable-next-line no-unused-vars
  const handleDelete = () => {
    if (onDelete && obligation && mode !== 'create') {
      onDelete(obligation);
    }
    onCancel();
  };

  const renderField = (label: string, field: keyof Obligation, useTag: boolean = true, required: boolean = false) => {
    const value = editObligation[field];
    const isEditable = mode === 'edit' || mode === 'create';

    if (isEditable) {
      const inputStyle = {
        width: 400,
        borderRadius: themeToken.borderRadiusSM,
        backgroundColor: '#f5f5f5', // Light grey background
        border: `1px solid ${themeToken.colorBorder}`,
        boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.05)'
      };

      if (field === 'status') {
        return (
          <Flex gap={12} align="center" style={{ marginBottom: 16 }}>
            <Text strong style={{ minWidth: 120, fontSize: 14, color: themeToken.colorTextSecondary }}>
              {label}
              {required ? ' *' : ''}:
            </Text>
            <Select
              value={value || undefined}
              onChange={(val) => handleInputChange(field, val)}
              style={inputStyle}
              options={[
                { value: 'Draft', label: 'Draft' },
                { value: 'Active', label: 'Active' },
                { value: 'Signed', label: 'Signed' }
              ]}
              placeholder={`Select ${label}`}
              size="large"
            />
          </Flex>
        );
      }
      if (field === 'frequency') {
        return (
          <Flex gap={12} align="center" style={{ marginBottom: 16 }}>
            <Text strong style={{ minWidth: 120, fontSize: 14, color: themeToken.colorTextSecondary }}>
              {label}
              {required ? ' *' : ''}:
            </Text>
            <Select
              value={value || undefined}
              onChange={(val) => handleInputChange(field, val)}
              style={inputStyle}
              options={[
                { value: 'one-time', label: 'One-Time' },
                { value: 'recurring', label: 'Recurring' },
                { value: 'as-needed', label: 'As Needed' }
              ]}
              placeholder={`Select ${label}`}
              size="large"
            />
          </Flex>
        );
      }
      if (field === 'dueDate' || field === 'createdDate') {
        return (
          <Flex gap={12} align="center" style={{ marginBottom: 16 }}>
            <Text strong style={{ minWidth: 120, fontSize: 14, color: themeToken.colorTextSecondary }}>
              {label}
              {required ? ' *' : ''}:
            </Text>
            <DatePicker
              value={value ? dayjs(value) : null}
              onChange={(date) => handleInputChange(field, date ? date.toISOString() : null)}
              style={inputStyle}
              size="large"
              format="YYYY-MM-DD"
            />
          </Flex>
        );
      }
      if (field === 'description') {
        return (
          <Flex gap={12} align="center" style={{ marginBottom: 16 }}>
            <Text strong style={{ minWidth: 120, fontSize: 14, color: themeToken.colorTextSecondary }}>
              {label}
              {required ? ' *' : ''}:
            </Text>
            <Input.TextArea
              value={value || ''}
              onChange={(e) => handleInputChange(field, e.target.value)}
              style={{ ...inputStyle, height: 100 }}
              rows={4}
              size="large"
            />
          </Flex>
        );
      }
      return (
        <Flex gap={12} align="center" style={{ marginBottom: 16 }}>
          <Text strong style={{ minWidth: 120, fontSize: 14, color: themeToken.colorTextSecondary }}>
            {label}
            {required ? ' *' : ''}:
          </Text>
          <Input
            value={value || ''}
            onChange={(e) => handleInputChange(field, e.target.value)}
            style={inputStyle}
            size="large"
          />
        </Flex>
      );
    }

    // View mode - format the display value based on the field
    const getDisplayValue = () => {
      if (field === 'dueDate' || field === 'createdDate') {
        return formatDate(value);
      }
      if (field === 'frequency') {
        return formatFrequency(value);
      }
      return value || '-';
    };

    return (
      <Flex gap={12} align="center" style={{ marginBottom: 12 }}>
        <Text strong style={{ minWidth: 120, fontSize: 14, color: themeToken.colorTextSecondary }}>
          {label}:
        </Text>
        {useTag ? (
          <Tag
            color={
              label === 'Status'
                ? value === 'Draft'
                  ? 'blue'
                  : value === 'Active'
                    ? 'green'
                    : 'purple'
                : label === 'Frequency'
                  ? 'cyan'
                  : 'default'
            }
            style={{
              fontSize: 14,
              padding: '4px 10px',
              borderRadius: themeToken.borderRadiusSM,
              background: themeToken.colorBgContainer,
              border: `1px solid ${themeToken.colorBorder}`
            }}
          >
            {getDisplayValue()}
          </Tag>
        ) : (
          <Text style={{ fontSize: 14, color: themeToken.colorText }}>{getDisplayValue()}</Text>
        )}
      </Flex>
    );
  };

  return (
    <Modal
      title={
        <Title level={4} style={{ margin: 0, color: themeToken.colorPrimary }}>
          {/* {mode === 'edit' ? 'Edit ' : ' Details'} */}
          {mode === 'create' ? 'Create' : mode === 'edit' ? 'Edit ' : ' Details'}
        </Title>
      }
      open={open}
      onCancel={onCancel}
      footer={
        <Flex justify="flex-end" align="center">
          {(mode === 'edit' || mode === 'create') && (
            <Flex gap={8}>
              <Button onClick={onCancel} style={{ borderRadius: themeToken.borderRadiusSM }}>
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleSave}
                disabled={!isChanged}
                style={{
                  borderRadius: themeToken.borderRadiusSM,
                  background: isChanged ? themeToken.colorPrimary : themeToken.colorBgContainer,
                  color: isChanged ? themeToken.colorWhite : themeToken.colorTextDisabled
                }}
              >
                Save
              </Button>
            </Flex>
          )}
          {mode === 'view' && (
            <Button onClick={onCancel} style={{ borderRadius: themeToken.borderRadiusSM }}>
              Close
            </Button>
          )}
        </Flex>
      }
      width={600}
      style={{ top: 20, padding: themeToken.paddingLG, borderRadius: themeToken.borderRadiusLG }}
      bodyStyle={{
        background: themeToken.colorBgElevated,
        borderRadius: themeToken.borderRadiusSM,
        boxShadow: themeToken.boxShadowSecondary
      }}
    >
      <Flex
        vertical
        gap={24}
        style={{
          padding: themeToken.paddingLG,
          background: themeToken.colorBgContainer,
          borderRadius: themeToken.borderRadiusSM
        }}
      >
        <Flex vertical gap={8}>
          <Title level={5} style={{ color: themeToken.colorTextHeading, margin: 0 }}>
            Obligation Information
          </Title>
          {renderField('Name', 'name', true, true)}
          {renderField('Description', 'description', false)}
          {renderField('Status', 'status', true)}
          {renderField('Type', 'type', true)}
        </Flex>
        <Flex vertical gap={8}>
          <Title level={5} style={{ color: themeToken.colorTextHeading, margin: 0 }}>
            Assignment Details
          </Title>
          {renderField('Owner', 'ownerName', true)}
          {renderField('Frequency', 'frequency', true)}
          {renderField('Due Date', 'dueDate', true)}
          {renderField('Contract Name', 'contractName', true)}
        </Flex>
      </Flex>
    </Modal>
  );
};

export default ObligationDetailModal;
