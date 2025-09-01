import React, { useEffect, useState } from 'react';

import { Form, message } from 'antd';
import { filter, isEmpty } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { getBillingPreferencesMetadata, getTaxInvoicesMetadata } from '@/components/common/metadata/billing/billing';
import { ApiPathNames } from '@/constants/entity';
import { useGetSelectOptionsQuery, usePostCrmObjectMutation } from '@/redux/actions';
import { IMetadata } from '@/types/common';

import ModalForm from '../../common/modal/ModalForm';

// const dateFields: string[] = [
//   'billingDayOfMonth',
//   'invoicedayofthemonth',
//   'createdDate'
// ];

type Props = {
  open: boolean;
  entity?: string;
  onCancel: () => any;
  editData?: any;
  query: any;
  referenceId?: string;
  scope?: string;
};

const BillingPreferencesConfigurationModal: React.FC<Props> = ({
  open,
  onCancel,
  query,
  entity,
  referenceId,
  scope = 'Organization',
  editData = {}
}) => {
  const [form] = Form.useForm<any>();
  const [upsert] = usePostCrmObjectMutation();
  const [isLoading, setIsLoading] = useState(false);
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  useEffect(() => {
    if (selectOptionsQuery?.isSuccess) {
      if (entity === 'taxInvoices') {
        const metadata = getTaxInvoicesMetadata();
        const editFields: any = filter(metadata, (e: IMetadata) => e?.isEditable);

        setFormItems(editFields);
      } else {
        const metadata = getBillingPreferencesMetadata({
          selectionMap: selectOptionsQuery?.data
        });
        const editFields: any = filter(metadata, (e: IMetadata) => e?.isEditable);

        setFormItems(editFields);
      }
    }
  }, [entity, selectOptionsQuery]);

  useEffect(() => {
    form.setFieldValue('scope', scope);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isEmpty(query?.data) && scope === 'Organization') {
      form.setFieldsValue(query.data?.[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, query]);

  useEffect(() => {
    if (!isEmpty(editData)) {
      form.setFieldsValue(editData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editData]);

  const handleSubmit = async (values: any) => {
    try {
      setIsLoading(true);
      const requestBody = {
        ...(scope === 'Organization' && { ...query.data?.[0] }),
        ...editData,
        name: `${scope} Billing Preferences`,
        ...values,
        referenceId
      };

      const testResponse: any = await upsert({
        pathName: ApiPathNames.Crm.billing_preferences,
        requestBody
      });
      if (testResponse?.data?.data && testResponse?.data?.status === 'SUCCESS') {
        message.success(testResponse?.data?.message);
        query?.refetch();
        handleClose();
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
    form.resetFields();
    onCancel();
  };

  return (
    <>
      <ModalForm
        open={open}
        form={form}
        title="Billing Preferences"
        fields={formItems}
        onCancel={handleClose}
        onSubmit={handleSubmit}
        primaryActionLabel="Save"
      >
        {isLoading && <Loading />}
      </ModalForm>
    </>
  );
};

export default BillingPreferencesConfigurationModal;
