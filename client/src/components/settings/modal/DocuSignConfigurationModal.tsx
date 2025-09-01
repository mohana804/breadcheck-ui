import React, { useEffect, useState } from 'react';

import { Form, message } from 'antd';
import { isEmpty } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { FieldDataTypes } from '@/constants/app';
import { usePostClmObjectMutation } from '@/redux/actions';

import ModalForm from '../../common/modal/ModalForm';

type Props = {
  open: boolean;
  entity: string;
  onCancel: () => any;
  query: any;
};

const DocuSignConfigurationModal: React.FC<Props> = ({ open, entity, onCancel, query }) => {
  const [form] = Form.useForm<any>();
  const [upsert] = usePostClmObjectMutation();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isEmpty(query?.data)) {
      form.setFieldsValue(query.data?.content?.[0]);
    }
  }, [form, query]);

  const handleSubmit = async (values: any) => {
    try {
      setIsLoading(true);
      const testResponse: any = await upsert({
        pathName: `docu-sign`,
        requestBody: values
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
            name: 'baseUrl',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            label: 'Base URL',
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'oauthBasePath',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            label: 'OAuth Base Path',
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'clientId',
            type: FieldDataTypes.text,
            label: 'Client ID',
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'clientSecret',
            label: 'Client Secret',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'accountId',
            label: 'Account ID',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: false }],
            span: 24
          },
          {
            name: 'userId',
            label: 'User ID',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: false }],
            span: 24
          },
          {
            name: 'privateKey',
            label: 'Private Key',
            type: FieldDataTypes.textArea,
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

export default DocuSignConfigurationModal;
