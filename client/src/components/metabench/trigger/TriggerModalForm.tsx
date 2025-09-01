'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter, find, map } from 'lodash';

import { getTriggerMetadata } from '@/components/common/metadata/metabench';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import {
  useGetAllMetabenchObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: MetabenchRenderType;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const TriggerModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, openedEntity, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const allEntityDefsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.entity_definition_all });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Metabench.trigger,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTriggersQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.trigger_all });

  useEffect(() => {
    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      form.setFieldsValue({
        ...editedData,
        isActive: editedData?.isActive !== undefined ? editedData?.isActive : true,
        tags
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  useEffect(() => {
    if (allEntityDefsQuery?.isSuccess || entityDefQuery?.isSuccess || selectOptionsQuery?.isSuccess) {
      const metadata = getTriggerMetadata({
        entityDef: entityDefQuery?.data,
        objectOptions: allEntityDefsQuery?.data,
        selectionMap: selectOptionsQuery?.data,
        triggerOptions: allTriggersQuery?.data
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
  }, [allEntityDefsQuery, allTriggersQuery, editedData, entityDefQuery, openedEntity, selectOptionsQuery]);

  const handleSubmit = (values: any) => {
    let payload = { ...editedData, ...values };
    if (values?.dependentTriggerId) {
      const found = find(allTriggersQuery?.data, (e) => e?.id === values?.dependentTriggerId);
      if (found) {
        payload.dependentTriggerName = found?.name;
      }
    }
    onSubmit(payload);
    form.resetFields();
  };

  return (
    <ModalForm
      title={
        <>
          {openedEntity}
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
        </>
      }
      fields={formItems}
      form={form}
      mode={mode}
      open={open}
      onCancel={onClose}
      onSubmit={handleSubmit}
    ></ModalForm>
  );
};

export default TriggerModalForm;
