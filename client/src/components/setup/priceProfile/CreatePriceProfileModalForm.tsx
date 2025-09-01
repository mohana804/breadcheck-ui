'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter } from 'lodash';

import { getCreatePriceProfileMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllSetupObjectsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

type Props = {
  mode?: Mode;
  editedData?: any;
  open: boolean;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const CreatePriceProfileModalForm: React.FC<Props> = ({ ...props }) => {
  const { mode, editedData, open, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<any[]>([]);
  const allProfilesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.priceProfile });

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData?.data });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  useEffect(() => {
    const metadata = getCreatePriceProfileMetadata(true, mode, editedData?.data.type);
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  }, [allProfilesQuery, mode, editedData]);

  const onValuesChange = (changedValues: any, values: any) => {
    const enableIsStandard = !(
      values.type && filter(allProfilesQuery?.data, (e) => e?.isStandard && values.type == e?.type)?.length == 0
    );
    const metadata = getCreatePriceProfileMetadata(enableIsStandard, mode, values.type);
    const editFields = filter(metadata, (e: any) => e?.isEditable);
    setFormItems(editFields);
  };

  const replaceFields = (oldObject: any, newObject: any) => {
    const clonedObject = JSON.parse(JSON.stringify(oldObject));
    for (const key in newObject) {
      if (Object.prototype.hasOwnProperty.call(newObject, key)) {
        clonedObject.data[key] = newObject[key];
      }
    }
    return clonedObject;
  };

  const handleSubmit = (values: any) => {
    let payload = { ...values };
    onSubmit(mode == Mode.Create ? payload : replaceFields(editedData, payload)?.data);
    form.resetFields();
  };

  return (
    <ModalForm
      title={generateModalTitle(['Price Profile', mode == Mode.Create ? 'Create' : 'Edit'])}
      width={600}
      fields={formItems}
      form={form}
      mode={mode}
      open={open}
      onValuesChange={onValuesChange}
      onCancel={onClose}
      onSubmit={handleSubmit}
      mask={false}
      maskClosable={true}
    ></ModalForm>
  );
};

export default CreatePriceProfileModalForm;
