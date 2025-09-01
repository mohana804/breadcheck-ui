'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import dayjs from 'dayjs';
import { each, filter, has, map } from 'lodash';

import { getTerritoryMetadata } from '@/components/common/metadata/admin';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { useGetAllTerritoriesQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = {
  editedData: any;
  isUpserting?: boolean;
  mode?: Mode;
  open: boolean;
  territory?: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const dateFields: string[] = [];

const TerritoryModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, isUpserting, mode, open, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const allTerritories = useGetAllTerritoriesQuery({});

  useEffect(() => {
    if (allTerritories?.isSuccess) {
      const metadata = getTerritoryMetadata({
        parentTerritoryOptions: allTerritories?.data
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);

      setFormItems(editFields);
    }
  }, [allTerritories, editedData]);

  useEffect(() => {
    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      form.setFieldsValue({
        ...editedData,
        isActive: editedData?.isActive !== undefined ? editedData?.isActive : true,
        tags
      });
      each(dateFields, (field: string) => {
        if (has(editedData, field)) {
          form.setFieldsValue({
            [field]: editedData?.[field] ? dayjs(editedData?.[field]) : dayjs()
          });
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  const handleSubmit = (values: any) => {
    onSubmit({ ...editedData, ...values });
    form.resetFields();
  };

  return (
    <ModalForm
      title={generateModalTitle(['Territory', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      onCancel={onClose}
      onSubmit={handleSubmit}
      submitting={isUpserting}
    />
  );
};

export default TerritoryModalForm;
