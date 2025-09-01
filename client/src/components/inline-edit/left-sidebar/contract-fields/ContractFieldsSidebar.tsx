import React, { useState, useEffect } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { Form as AntForm, Select, Input, DatePicker, Button, Tooltip } from 'antd';
import dayjs from 'dayjs';
import styled from 'styled-components';

import { IContract } from '@/types/clm';

const Sidebar = styled.div`
  background: ${(props) => props.theme.antd.colorWhite};
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 8px;
  padding: 8px;
  height: 100%;
`;

const StyledContainer = styled.div`
  padding: 0 16px;
`;

const StyledHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: between;
  margin-bottom: 16px;
`;

const StyledTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.antd?.colorText || '#262626'};
  margin: 0;
`;

const StyledSelectContainer = styled.div`
  margin-bottom: 24px;
`;

const StyledLabel = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.antd?.colorText || '#262626'};
`;

const StyledFormContainer = styled.div`
  border: 1px solid ${({ theme }) => theme.antd?.colorBorder || '#d9d9d9'};
  border-radius: 8px;
  padding: 16px;
  background-color: ${({ theme }) => theme.antd?.colorBgContainer || '#ffffff'};
  width: 100%;

  .ant-form {
    width: 100%;
  }

  .ant-row {
    width: 100% !important;
    flex: 1;
  }

  .ant-col {
    width: 100% !important;
    max-width: 100% !important;
    flex: 1;
  }

  .ant-form-item {
    width: 100%;
    margin-bottom: 0;
  }

  .ant-form-item-control {
    width: 100%;
  }

  .ant-input,
  .ant-select,
  .ant-picker,
  .ant-input-number {
    width: 100% !important;
  }
`;

const StyledEmptyState = styled.div`
  text-align: center;
  padding: 64px 16px;
  color: ${({ theme }) => theme.antd?.colorTextTertiary || '#8c8c8c'};
`;

const StyledEmptyTitle = styled.div`
  font-size: 16px;
  margin-bottom: 8px;
`;

const StyledEmptyDescription = styled.div`
  font-size: 14px;
`;

const StyledInfoIcon = styled(InfoCircleOutlined)`
  color: ${({ theme }) => theme.antd?.colorTextTertiary || '#8c8c8c'};
  margin-left: 8px;
  cursor: help;

  &:hover {
    color: ${({ theme }) => theme.antd?.colorPrimary || '#1890ff'};
  }
`;

interface ContractFieldsProps {
  contractData: IContract;
  onAddField?: (field: { name: string; label: string; value: string; type: string }) => void; //eslint-disable-line
  setLeftSidebar?: React.Dispatch<
    React.SetStateAction<{ open: boolean; type?: 'compare' | 'clause' | 'contract' | 'fields' }>
  >;
}

const basicFields = [
  { key: 'annualContractValue', label: 'Annual Contract Value', type: 'text' },
  { key: 'contractCategory', label: 'Contract Category', type: 'text' },
  { key: 'contractEndDate', label: 'Contract End Date', type: 'date' },
  { key: 'contractNumber', label: 'Contract Number', type: 'text' },
  { key: 'contractStartDate', label: 'Contract Start Date', type: 'date' },
  { key: 'currency', label: 'Currency', type: 'text' },
  { key: 'effectiveDate', label: 'Effective Date', type: 'date' },
  { key: 'expirationDate', label: 'Expiration Date', type: 'date' },
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'netContractValue', label: 'Net Contract Value', type: 'text' },
  { key: 'totalContractValue', label: 'Total Contract Value', type: 'text' },
  { key: 'type', label: 'Type', type: 'text' }
];

const ContractFieldsSidebar: React.FC<ContractFieldsProps> = ({ contractData, onAddField, setLeftSidebar }) => {
  const [form] = AntForm.useForm<any>();
  const [selectedFieldName, setSelectedFieldName] = useState<string | null>(null);

  useEffect(() => {
    if (contractData) {
      const fieldValues: Record<string, any> = { ...contractData };
      const dateKeys = ['contractStartDate', 'contractEndDate', 'effectiveDate', 'expirationDate'];

      dateKeys.forEach((key) => {
        if (contractData[key as keyof IContract]) {
          fieldValues[key] = dayjs(contractData[key as keyof IContract]);
        }
      });

      form.setFieldsValue(fieldValues as any);
    }
  }, [contractData, form, selectedFieldName]);

  const handleAddField = () => {
    if (!selectedField || !contractData) return;

    const initialValue = (contractData as any)[selectedField.key];
    let displayValue = '';

    if (selectedField.type === 'date') {
      if (initialValue) {
        displayValue = dayjs(initialValue).format('MM/DD/YY');
      } else {
        const formValue = form.getFieldValue(selectedField.key);
        displayValue = formValue ? dayjs(formValue).format('MM/DD/YY') : '';
      }
    } else {
      displayValue = initialValue ?? form.getFieldValue(selectedField.key) ?? '';
    }

    if (onAddField) {
      onAddField({
        name: selectedField.key,
        label: selectedField.label,
        value: displayValue,
        type: selectedField.type
      });
    }
  };

  if (!contractData) {
    return (
      <div className="contract-fields p-4">
        <div className="text-center py-8">
          <div className="text-red-500">Contract not found</div>
        </div>
      </div>
    );
  }

  const selectedField = selectedFieldName ? basicFields.find((field) => field.key === selectedFieldName) : null;

  const fieldOptions = basicFields.map((field) => {
    const hasValue =
      contractData &&
      (contractData as any)[field.key] !== null &&
      (contractData as any)[field.key] !== undefined &&
      (contractData as any)[field.key] !== '';

    return {
      value: field.key,
      label: (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{field.label}</span>
          {hasValue && (
            <span
              style={{
                fontSize: '12px',
                color: '#52c41a',
                marginLeft: '8px',
                fontWeight: 'bold'
              }}
            >
              ●
            </span>
          )}
        </div>
      ),
      field: field
    };
  });

  return (
    <Sidebar className="h-full overflow-y-auto">
      <div className="flex justify-end mb-2">
        <Button shape="circle" size="small" onClick={() => setLeftSidebar?.({ open: false })}>
          X
        </Button>
      </div>
      <StyledContainer>
        <StyledHeader>
          <StyledTitle>Contract Fields</StyledTitle>
        </StyledHeader>

        <StyledSelectContainer>
          <StyledLabel>Select Field to Edit</StyledLabel>
          <Select
            style={{ width: '100%' }}
            placeholder="Choose a field to edit"
            value={selectedFieldName}
            onChange={setSelectedFieldName}
            options={fieldOptions}
            showSearch
            filterOption={(input, option) => {
              const searchValue = input.toLowerCase();
              const optionText = option?.value ? String(option.value).toLowerCase() : '';
              return optionText.includes(searchValue);
            }}
          />
        </StyledSelectContainer>

        {selectedField ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <StyledLabel>Edit: {selectedField.label}</StyledLabel>
              <Tooltip
                title="Select a field from the dropdown, then click 'Add Field' to insert its value into your document at the desired position. You can then edit the value directly in the document."
                placement="right"
                mouseEnterDelay={0.3}
              >
                <StyledInfoIcon />
              </Tooltip>
            </div>

            <StyledFormContainer>
              <AntForm form={form} layout="vertical">
                <AntForm.Item name={selectedField.key} label={selectedField.label}>
                  {selectedField.type === 'date' ? (
                    contractData && (contractData as any)[selectedField.key] ? (
                      <DatePicker
                        style={{ width: '100%' }}
                        disabled={true}
                        value={dayjs((contractData as any)[selectedField.key])}
                      />
                    ) : (
                      <DatePicker style={{ width: '100%' }} />
                    )
                  ) : contractData && (contractData as any)[selectedField.key] ? (
                    <Input disabled={true} value={(contractData as any)[selectedField.key]} />
                  ) : (
                    <Input />
                  )}
                </AntForm.Item>

                <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                  <Button
                    type="default"
                    onClick={handleAddField}
                    disabled={!contractData || (!contractData as any)[selectedField.key]}
                  >
                    Add Field
                  </Button>
                </div>
              </AntForm>
            </StyledFormContainer>
          </div>
        ) : (
          <StyledEmptyState>
            <StyledEmptyTitle>Select a field to edit</StyledEmptyTitle>
            <StyledEmptyDescription>
              Select a field from the dropdown, then click Add Field to insert its value into your document at the
              desired position. You can then edit the value directly in the document.
            </StyledEmptyDescription>
          </StyledEmptyState>
        )}
      </StyledContainer>
    </Sidebar>
  );
};

export default ContractFieldsSidebar;
