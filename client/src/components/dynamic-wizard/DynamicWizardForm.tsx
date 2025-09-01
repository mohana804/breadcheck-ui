'use client';
import React, { useState, useEffect } from 'react';

import { EditOutlined } from '@ant-design/icons';
import { Button, Form, Steps } from 'antd';
import dayjs from 'dayjs';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import {
  getDynamicDetailsMetadata,
  getPersonalInfoMetadata,
  getAgreementDetailsMetadata
} from '@/components/common/metadata/dynamic/wizard';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';

import EditFieldsModal from './EditFieldsModal';

interface DynamicWizardFormProps {
  currentStep: number;
  onStepChange: (step: number) => void; // eslint-disable-line
  steps?: any[];
  showStepIndicator?: boolean;
}

interface WizardStep {
  content: React.ReactNode;
  title: string;
  description?: string;
}

const DynamicWizardForm: React.FC<DynamicWizardFormProps> = ({
  currentStep,
  onStepChange,
  steps: propSteps,
  showStepIndicator = true
}) => {
  const [form] = Form.useForm();
  const [formData, setFormData] = useState<any>({});
  const [stepFormData, setStepFormData] = useState<Record<number, any>>({});
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentEditStep, setCurrentEditStep] = useState<string>('');
  const [customFields, setCustomFields] = useState({
    personalInfo: getPersonalInfoMetadata(),
    DynamicDetails: getDynamicDetailsMetadata(),
    agreementDetails: getAgreementDetailsMetadata()
  });

  useEffect(() => {
    if (propSteps && propSteps.length > 0) {
      const initialValues: any = {};

      propSteps.forEach((step) => {
        if (step.fields && step.fields.length > 0) {
          step.fields.forEach((field: any) => {
            if (field.name) {
              initialValues[field.name] = field.defaultValue || '';
            }
          });
        }
      });

      form.setFieldsValue(initialValues);
    }
  }, [propSteps, form]);

  const handleNext = async () => {
    try {
      const values = await form.validateFields();
      setStepFormData((prev) => ({
        ...prev,
        [currentStep]: values
      }));
      setFormData({ ...formData, ...values });
      onStepChange(currentStep + 1);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handlePrevious = () => {
    const currentValues = form.getFieldsValue();
    setStepFormData((prev) => ({
      ...prev,
      [currentStep]: currentValues
    }));
    onStepChange(currentStep - 1);
  };

  useEffect(() => {
    if (stepFormData[currentStep]) {
      form.setFieldsValue(stepFormData[currentStep]);
    }
  }, [currentStep, stepFormData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const finalData = { ...formData, ...values };
      console.log('Final form data:', finalData);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  // eslint-disable-next-line
  const handleFinish = async () => {
    try {
      const values = await form.validateFields();
      setFormData({ ...formData, ...values });
      onStepChange(3);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleEditFields = (step: string) => {
    setCurrentEditStep(step);
    setEditModalVisible(true);
  };

  const handleEditModalClose = () => {
    setEditModalVisible(false);
  };

  const handleFieldsUpdate = (step: string, updatedFields: any[]) => {
    setCustomFields((prev) => ({
      ...prev,
      [step]: updatedFields
    }));
    setEditModalVisible(false);
  };

  const formatDate = (date: any) => {
    if (!date) return '-';
    return dayjs(date).format('YYYY-MM-DD');
  };

  const renderPersonalInfo = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-medium">Personal Information</h2>
        <Button type="text" icon={<EditOutlined />} onClick={() => handleEditFields('personalInfo')}>
          Edit Fields
        </Button>
      </div>
      <FormItemsRenderer form={form} fields={customFields.personalInfo} rowGutter={16} colGutter={16} />
    </div>
  );

  const renderDynamicDetails = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-medium">Dynamic Details</h2>
        <Button type="text" icon={<EditOutlined />} onClick={() => handleEditFields('DynamicDetails')}>
          Edit Fields
        </Button>
      </div>
      <FormItemsRenderer form={form} fields={customFields.DynamicDetails} rowGutter={16} colGutter={16} />
    </div>
  );

  const renderAgreementDetails = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-medium">Agreement Details</h2>
        <Button type="text" icon={<EditOutlined />} onClick={() => handleEditFields('agreementDetails')}>
          Edit Fields
        </Button>
      </div>
      <FormItemsRenderer form={form} fields={customFields.agreementDetails} rowGutter={16} colGutter={16} />
    </div>
  );

  const renderReview = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Personal Information</h3>
        <div className="mt-2 space-y-2">
          <p>
            <strong>Full Name:</strong> {formData.fullName || '-'}
          </p>
          <p>
            <strong>Email:</strong> {formData.email || '-'}
          </p>
          <p>
            <strong>Company:</strong> {formData.company || '-'}
          </p>
          <p>
            <strong>Position:</strong> {formData.position || '-'}
          </p>
          <p>
            <strong>Dynamic Type:</strong> {formData.dynamicType || '-'}
          </p>
        </div>
      </div>
      <div>
        <h3 className="text-lg font-medium">Dynamic Details</h3>
        <div className="mt-2 space-y-2">
          <p>
            <strong>Dynamic Title:</strong> {formData.dynamicTitle || '-'}
          </p>
          <p>
            <strong>Description:</strong> {formData.description || '-'}
          </p>
          <p>
            <strong>Start Date:</strong> {formatDate(formData.startDate)}
          </p>
          <p>
            <strong>End Date:</strong> {formatDate(formData.endDate)}
          </p>
        </div>
      </div>
      <div>
        <h3 className="text-lg font-medium">Agreement Details</h3>
        <div className="mt-2 space-y-2">
          <p>
            <strong>Additional Details:</strong>
          </p>
          <p className="whitespace-pre-wrap">{formData.agreementDetails || '-'}</p>
        </div>
      </div>
    </div>
  );

  const defaultSteps = [
    {
      content: renderPersonalInfo(),
      title: 'Personal Information'
    },
    {
      content: renderDynamicDetails(),
      title: 'Dynamic Details'
    },
    {
      content: renderAgreementDetails(),
      title: 'Agreement Details'
    },
    {
      content: renderReview(),
      title: 'Review'
    }
  ];

  const renderCustomStep = (step: any) => {
    if (!step) return null;

    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-medium">{step.title}</h2>
        </div>
        {step.description && (
          <div className="mb-6">
            <Text className="text-gray-500">{step.description}</Text>
          </div>
        )}
        <FormItemsRenderer
          form={form}
          fields={(step.fields || []).map((field: any) => {
            if (field.cellClass && field.isEditable !== undefined) {
              return field;
            }

            let processedOptions = field.options;
            if (field.type === 'select' && Array.isArray(field.options)) {
              processedOptions = field.options.map((option: any) => {
                if (typeof option === 'object' && option.value !== undefined) {
                  return {
                    id: option.value,
                    name: option.label || option.value
                  };
                }
                return { id: option, name: option };
              });
            }

            return {
              ...field,
              id: field.name,
              name: field.name,
              type:
                field.type === 'input'
                  ? FieldDataTypes.input
                  : field.type === 'textarea'
                    ? FieldDataTypes.textArea
                    : field.type === 'date'
                      ? FieldDataTypes.date
                      : field.type === 'select'
                        ? FieldDataTypes.picklist
                        : FieldDataTypes.input,
              isEditable: true,
              isViewable: true,
              cellClass: 'cell',
              hide: false,
              options: processedOptions,
              optionsKeyField: 'id',
              optionsNameField: 'name',
              span: field.span || 24,
              rules:
                field.required || (field.rules && field.rules.some((rule: any) => rule.required))
                  ? [{ required: true, message: `${field.label} is required` }]
                  : []
            };
          })}
          rowGutter={16}
          colGutter={16}
        />
      </div>
    );
  };

  const wizardSteps: WizardStep[] =
    propSteps && propSteps.length > 0
      ? propSteps.map((step, index) => ({
          content: renderCustomStep(step),
          title: step.title || `Step ${index + 1}`,
          description: step.description
        }))
      : defaultSteps;

  return (
    <div className="flex-1 flex flex-col">
      <Form form={form} layout="vertical" className="flex-1" initialValues={formData}>
        {showStepIndicator && wizardSteps.length > 1 && (
          <div className="mb-4">
            <Steps
              current={currentStep}
              items={wizardSteps.map((step) => ({
                title: step.title,
                description: step.description
              }))}
            />
          </div>
        )}
        <div className="flex-1 overflow-auto p-6 bg-white rounded-lg">{wizardSteps[currentStep]?.content}</div>

        <div className="flex justify-end gap-4 mt-4">
          {currentStep > 0 && <Button onClick={handlePrevious}>Previous</Button>}
          {currentStep < wizardSteps.length - 1 && (
            <Button type="primary" onClick={handleNext}>
              Next
            </Button>
          )}
          {currentStep === wizardSteps.length - 1 && (
            <Button type="primary" onClick={handleSubmit}>
              Submit
            </Button>
          )}
        </div>
      </Form>

      <EditFieldsModal
        visible={editModalVisible}
        onClose={handleEditModalClose}
        step={currentEditStep}
        fields={customFields[currentEditStep as keyof typeof customFields] || []}
        onUpdate={(fields: any) => handleFieldsUpdate(currentEditStep, fields)}
      />
    </div>
  );
};

export default DynamicWizardForm;
