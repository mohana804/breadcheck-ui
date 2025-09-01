import React, { useEffect, useState } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { Flex, Form, Tooltip } from 'antd';

import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetMetabenchApiQuery, usePostMetabenchApiMutation } from '@/redux/actions';
import { IMetadata } from '@/types/common';

type Props = {
  open: boolean;
  jobId: string;
  onCancel: () => any;
  // eslint-disable-next-line no-unused-vars
};

const JobCreateSiModal: React.FC<Props> = ({ open, jobId, onCancel }) => {
  const [form] = Form.useForm();

  const [allFields, setAllFields] = useState<IMetadata[]>([]);

  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const [convertJobToSIData, { isLoading }] = usePostMetabenchApiMutation();

  useEffect(() => {
    if (allCurrenciesQuery?.isSuccess) {
      setAllFields([
        {
          name: 'action',
          labelRenderer: (
            <Flex gap={4}>
              Action
              <Tooltip title="Action for this Job Record">
                <InfoCircleOutlined className="text-blue-600" />
              </Tooltip>
            </Flex>
          ),
          type: FieldDataTypes.radio,
          options: [
            { value: 'CREATE_UPDATE', label: 'Create and Update' },
            { value: 'CREATE', label: 'Create' },
            { value: 'UPDATE', label: 'Update' }
          ],
          optionsKeyField: 'value',
          optionsNameField: 'label',
          hide: true,
          isEditable: true,
          isViewable: false,
          rules: [{ required: true }],
          span: 24
        }
      ]);

      form.setFieldValue('action', 'CREATE_UPDATE');
    }
  }, [allCurrenciesQuery, form]);

  const handleSubmit = async (values: any) => {
    // console.log({ values });
    const { currencyIsoCode, action } = values;
    const payload = {
      jobId,
      dataset: 'SI DataSet',
      currencyCode: currencyIsoCode,
      action
    };
    // console.log({payload});
    const response: any = await convertJobToSIData({
      pathName: ApiPathNames.Catalog.convert_to_sis,
      payload
    });
    dispatchResponseMessage({
      entity: 'SI Data',
      response,
      successMessage: response?.data?.message,
      errorMessage: response?.data?.message || 'SI Data creation failed'
    });
    form.resetFields();
    onCancel?.();
  };

  return (
    <ModalForm
      width={500}
      open={open}
      form={form}
      title={generateModalTitle(['Job', 'Create Catalog'])}
      fields={allFields}
      onCancel={onCancel}
      onSubmit={handleSubmit}
      submitting={isLoading}
      primaryActionLabel="Create"
    ></ModalForm>
  );
};

export default JobCreateSiModal;
