import React, { useState, useEffect } from 'react';

import { PlusOutlined, DeleteOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { Modal, Form, Input, Select, Button, Space, Tooltip } from 'antd';
import type { Rule } from 'antd/es/form';

import { CustomFieldMetadata, availableFieldTypes } from '@/components/common/metadata/dynamic/wizard';
import { FieldDataTypes } from '@/constants/app';

interface EditFieldsModalProps {
  visible: boolean;
  onClose: () => void;
  step?: string;
  fields?: CustomFieldMetadata[];
  editedData?: any;
  onUpdate: (data: any) => void; // eslint-disable-line
}

const EditFieldsModal: React.FC<EditFieldsModalProps> = ({ visible, onClose, step, fields, onUpdate }) => {
  // eslint-disable-next-line
  const [form] = Form.useForm();
  const [editedFields, setEditedFields] = useState<CustomFieldMetadata[]>(fields || []);

  useEffect(() => {
    if (visible && fields) {
      setEditedFields([...fields]);
    }
  }, [visible, fields]);

  const handleAddField = () => {
    const newField: CustomFieldMetadata = {
      id: `field_${Date.now()}`,
      name: `field_${Date.now()}`,
      type: FieldDataTypes.input,
      label: '',
      isEditable: true,
      isViewable: true,
      span: 24,
      editable: true,
      hide: false,
      cellClass: 'cell',
      rules: []
    };
    setEditedFields([...editedFields, newField]);
  };

  const handleRemoveField = (index: number) => {
    const newFields = [...editedFields];
    newFields.splice(index, 1);
    setEditedFields(newFields);
  };

  const handleFieldChange = (index: number, key: keyof CustomFieldMetadata, value: any) => {
    const newFields = [...editedFields];
    if (key === 'name') {
      newFields[index] = {
        ...newFields[index],
        [key]: String(value)
      };
    } else {
      newFields[index] = {
        ...newFields[index],
        [key]: value
      };
    }
    setEditedFields(newFields);
  };

  const handleSave = () => {
    onUpdate(editedFields);
  };

  const handleCancel = () => {
    setEditedFields([...(fields || [])]);
    onClose();
  };

  const renderFieldEditor = (field: CustomFieldMetadata, index: number) => (
    <div key={field.id} className="p-4 border rounded mb-4">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-medium">Field {index + 1}</h3>
        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleRemoveField(index)} />
      </div>

      <Space direction="vertical" className="w-full">
        <Form.Item label="Label" required>
          <Input
            value={field.label}
            onChange={(e) => handleFieldChange(index, 'label', e.target.value)}
            placeholder="Enter field label"
          />
        </Form.Item>

        <Form.Item label="Name" required>
          <Input
            value={typeof field.name === 'string' ? field.name : String(field.name)}
            onChange={(e) => handleFieldChange(index, 'name', e.target.value)}
            placeholder="Enter field name"
          />
        </Form.Item>

        <Form.Item
          label={
            <Space>
              Field Type
              <Tooltip title="The type of input field to display">
                <QuestionCircleOutlined />
              </Tooltip>
            </Space>
          }
          required
        >
          <Select
            value={field.type}
            onChange={(value) => handleFieldChange(index, 'type', value)}
            options={availableFieldTypes}
          />
        </Form.Item>

        <Form.Item label="Required">
          <Select
            value={field.rules?.some((rule: Rule) => 'required' in rule && rule.required)}
            onChange={(value) => {
              const rules: Rule[] = value ? [{ required: true, message: `Please enter ${field.label}` }] : [];
              handleFieldChange(index, 'rules', rules);
            }}
            options={[
              { value: true, label: 'Yes' },
              { value: false, label: 'No' }
            ]}
          />
        </Form.Item>

        <Form.Item label="Column Span">
          <Select
            value={field.span}
            onChange={(value) => handleFieldChange(index, 'span', value)}
            options={[
              { value: 24, label: 'Full Width' },
              { value: 12, label: 'Half Width' },
              { value: 8, label: 'One Third' },
              { value: 6, label: 'Quarter Width' }
            ]}
          />
        </Form.Item>
      </Space>
    </div>
  );

  return (
    <Modal
      title={`Edit ${step?.replace(/([A-Z])/g, ' $1').trim() || ''} Fields`}
      open={visible}
      onCancel={handleCancel}
      width={800}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button key="save" type="primary" onClick={handleSave}>
          Save Changes
        </Button>
      ]}
    >
      <div className="max-h-[60vh] overflow-y-auto">
        {editedFields.map((field, index) => renderFieldEditor(field, index))}

        <Button type="dashed" block icon={<PlusOutlined />} onClick={handleAddField} className="mt-4">
          Add Field
        </Button>
      </div>
    </Modal>
  );
};

export default EditFieldsModal;
