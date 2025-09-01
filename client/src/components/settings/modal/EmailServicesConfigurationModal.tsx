import React, { useEffect, useState } from 'react';

import { Form, message } from 'antd';
import { isEmpty } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { FieldDataTypes } from '@/constants/app';
import { useUpsertNotificationsObjectMutation } from '@/redux/actions';

import ModalForm from '../../common/modal/ModalForm';

type Props = {
  open: boolean;
  entity: string;
  onCancel: () => any;
  query: any;
};

const EmailServicesConfigurationModal: React.FC<Props> = ({ open, entity, onCancel, query }) => {
  const [form] = Form.useForm<any>();
  const [upsert] = useUpsertNotificationsObjectMutation();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isEmpty(query?.data)) {
      form.setFieldsValue(query?.data?.content?.[0]);
    }
  }, [form, query]);

  const handleSubmit = async (values: any) => {
    try {
      setIsLoading(true);
      const testResponse: any = await upsert({
        pathName: `email-config`,
        payload: values
      });
      if (testResponse?.data?.data && testResponse?.data?.status === 'SUCCESS') {
        message.success(testResponse?.data?.message);
        query?.refetch();
        onCancel();
      } else {
        message.error(testResponse?.error?.data?.data);
      }
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      console.log(error);
    }
  };

  const handleClose = () => {
    onCancel();
    form.resetFields();
  };

  return (
    <>
      <ModalForm
        width={480}
        open={open}
        form={form}
        title={entity}
        fields={[
          {
            name: 'userName',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            label: 'User Name',
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'password',
            type: FieldDataTypes.password,
            isEditable: true,
            isViewable: true,
            label: 'Password',
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'port',
            type: FieldDataTypes.text,
            label: 'Port',
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'host',
            label: 'Host',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'senderMailAddress',
            label: 'Sender Mail Address',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: false }],
            span: 24
          }
        ]}
        onCancel={handleClose}
        onSubmit={handleSubmit}
        primaryActionLabel="Save"
      >
        {isLoading && <Loading />}
      </ModalForm>
    </>
  );
};

export default EmailServicesConfigurationModal;
