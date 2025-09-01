import React, { useState, useEffect } from 'react';

import { Form, Select } from 'antd';
import { isEmpty } from 'lodash';

import { useGetSmartQuoteDetailsByTypeQuery, useUpsertSmartQuoteMutation } from '@/redux/actions';

import ModalForm from '../../common/modal/ModalForm';

type Props = {
  open: boolean;
  onCancel: () => void;
  // eslint-disable-next-line no-unused-vars
  onSubmit?: (values: any) => void;
  initialValues?: {
    notifyBeforeDays?: string;
  };
};

const ContractNotificationModal: React.FC<Props> = ({
  open,
  onCancel
  //onSubmit,
  //initialValues = {}
}) => {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const getContractOrgSettingsQuery = useGetSmartQuoteDetailsByTypeQuery({ type: 'organizationsettings', body: {} });
  const [upsert] = useUpsertSmartQuoteMutation();

  useEffect(() => {
    if (!isEmpty(getContractOrgSettingsQuery?.data?.results?.[0]?.settingvalue)) {
      try {
        let values = getContractOrgSettingsQuery?.data?.results?.[0]?.settingvalue;
        // Handle string values
        if (typeof values === 'string') {
          try {
            values = JSON.parse(values);
          } catch {
            values = [values]; // If not JSON, treat as single value
          }
        }
        // Ensure values is an array
        values = Array.isArray(values) ? values : [values];
        form.setFieldsValue({ id: values });
        console.log('Setting form values:', values); // Debug log
      } catch (error) {
        console.error('Error setting form values:', error);
      }
    }
  }, [form, getContractOrgSettingsQuery?.data]);

  const notificationOptions = [
    { label: '30 Days', value: '30' },
    { label: '60 Days', value: '60' },
    { label: '90 Days', value: '90' },
    { label: '120 Days', value: '120' }
  ];

  const handleSubmit = async (values: any) => {
    try {
      setIsLoading(true);
      await upsert({
        body: {
          ...getContractOrgSettingsQuery?.data?.results?.[0],
          scope: 'Contract',
          settingkey: 'Notify Before Contract Expiration Days',
          settingvalue: JSON.stringify(values.id) // Store array as JSON string
        },
        type: 'organizationsettings'
      });
      getContractOrgSettingsQuery.refetch();
      handleClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <ModalForm
      open={open}
      form={form}
      title="Org Settings"
      onCancel={handleClose}
      onSubmit={handleSubmit}
      submitting={isLoading}
      primaryActionLabel="Save"
      width={400}
      fields={[]}
    >
      <Form.Item
        name="id"
        label="Notify Before Contract Expiration Days"
        rules={[{ required: true, message: 'Please select at least one notification period' }]}
      >
        <Select
          mode="multiple"
          placeholder="Select notification periods"
          style={{ width: '100%' }}
          options={notificationOptions}
        />
      </Form.Item>
    </ModalForm>
  );
};

export default ContractNotificationModal;
