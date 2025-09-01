import React, { useState } from 'react';

import { Form as AntForm, Flex } from 'antd';
import { filter, map } from 'lodash';

import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { usePostPricingEngineApiMutation } from '@/redux/actions';
import { api_statuses } from '@/types/api';
import { mapToUnixDate } from '@/utils/dateUtils';

import RampLineTable from '../table/RampLineTable';

type Props = {
  rampLineData: any;
  open: boolean;
  refetchBag: () => any;
  onClose: () => any;
  onSubmit?: (values: any) => any; // eslint-disable-line
};

interface DataType {
  key: React.Key;
  active: boolean;
  quantityRamp: string;
  priceRamp: string;
  adjustmentType: string;
  startDate: string;
  endDate: string;
}

const ManageRampLineModal: React.FC<Props> = ({ ...props }) => {
  const { open, onClose, rampLineData, refetchBag } = props;
  const [rampLineForm] = AntForm.useForm();
  const [upsertRampLine] = usePostPricingEngineApiMutation();

  const [dataSource, setDataSource] = useState<DataType[]>([]);

  const onSave = () => {
    handleFinish(rampLineForm.getFieldsValue());
  };

  const handleFinish = async (values: any) => {
    const formValues = values;
    const _data = { ...formValues };
    const lineItem = rampLineData?.lineItem;
    const rampType = rampLineData?.rampType;
    const productConfigId = rampLineData?.productConfigId;
    const priceListItemId = rampLineData?.priceListItemId;

    let payload;
    if (rampType === 'auto') {
      payload = {
        lineItem,
        rampLines: Object.values(_data.rampLines)
      };
    } else {
      payload = {
        lineItem,
        rampLines: map(filter(Object.values(_data.rampLines)), (ramp: any) => ({
          ...ramp,
          active: ramp.active ? ramp.active : false,
          endDate: mapToUnixDate(ramp.endDate),
          lineItemId: lineItem.lineItemId,
          priceListItemId,
          productConfigurationId: productConfigId,
          startDate: mapToUnixDate(ramp.startDate)
        }))
      };
    }

    const pathName =
      rampType === 'auto' ? ApiPathNames.Pricing.ramp_lines_auto : ApiPathNames.Pricing.ramp_lines_manual;
    const response: any = await upsertRampLine({ pathName, payload });
    if (response?.data?.status?.toLowerCase() === api_statuses.success) {
      dispatchResponseMessage({ response, entity: 'Ramp Lines', name: values?.name });
      refetchBag();
      setDataSource([]);
      rampLineForm.resetFields();
      onClose();
    }
  };

  return (
    <Modal
      width={1200}
      open={open}
      title={'Manage Ramp Lines'}
      onCancel={onClose}
      footer={
        <Flex justify="end">
          <Button
            onClick={() => {
              rampLineForm.resetFields;
            }}
          >
            Reset
          </Button>
          <Button
            onClick={() => {
              rampLineForm.resetFields;
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button onClick={() => onSave()} htmlType="submit">
            Save
          </Button>
        </Flex>
      }
    >
      <AntForm form={rampLineForm} name="ramp-line-form" onFinish={handleFinish}>
        <RampLineTable
          rampLineForm={rampLineForm}
          rampLineData={rampLineData}
          dataSource={dataSource}
          setDataSource={setDataSource}
        />
      </AntForm>
    </Modal>
  );
};

export default ManageRampLineModal;
