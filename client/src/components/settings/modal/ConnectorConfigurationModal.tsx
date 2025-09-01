import React, { useEffect, useState } from 'react';

import { Form, message } from 'antd';
import { isEmpty } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { usePostMetabenchApiMutation } from '@/redux/actions';

import ModalForm from '../../common/modal/ModalForm';

type Props = {
  open: boolean;
  entity: string;
  onCancel: () => any;
  query: any;
};

const ConnectorConfigurationModal: React.FC<Props> = ({ open, entity, onCancel, query }) => {
  const [form] = Form.useForm<any>();
  const [upsertConnector] = usePostMetabenchApiMutation();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isEmpty(query?.data)) {
      form.setFieldsValue(query.data?.[0]);
    }
  }, [form, query]);

  const handleSubmit = async (values: any) => {
    try {
      setIsLoading(true);
      const testResponse: any = await upsertConnector({
        pathName: `${ApiPathNames.Metabench.connectors}/test`,
        payload: { ...values, connectorType: 'Salesforce' }
      });
      if (testResponse?.data?.data && testResponse?.data?.status === 'SUCCESS') {
        message.success(testResponse?.data?.message);
        const connectorResponse: any = await upsertConnector({
          pathName: ApiPathNames.Metabench.connectors,
          payload: { ...values, connectorType: 'Salesforce' }
        });
        if (connectorResponse?.data?.data && testResponse?.data?.status === 'SUCCESS') {
          message.success(connectorResponse?.data?.message);
        } else {
          message.error(connectorResponse?.error?.data?.data);
        }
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
            name: 'isSandbox',
            type: FieldDataTypes.switch,
            // options: [
            //   { value: false, label: 'Production' },
            //   { value: true, label: 'Sandbox' }
            // ],
            //label: 'Environment',
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'name',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'username',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'password',
            type: FieldDataTypes.password,
            isEditable: true,
            isViewable: true,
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
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'securityToken',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: false }],
            span: 24
          }
        ]}
        onCancel={handleClose}
        onSubmit={handleSubmit}
        primaryActionLabel="Test & Save"
      >
        {isLoading && <Loading />}
      </ModalForm>
    </>
  );
};

export default ConnectorConfigurationModal;
