'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { filter, includes, map } from 'lodash';

import { getGroupMetadata } from '@/components/common/metadata/admin';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { useGetAllRbacObjectsQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: MetabenchRenderType;
  parentData?: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const CustomModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, parentData, mode, open, openedEntity, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [associatedPolicies, setAssociatedPolicies] = useState<any>([]);

  const groupDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Rbac.group,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    { skip: mode === undefined }
  );
  const policyDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.policy,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allPoliciesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.policy });

  useEffect(() => {
    if (allPoliciesQuery?.isSuccess) {
      const policies = filter(allPoliciesQuery?.data, (r) => includes(parentData?.policies, r?.id));
      setAssociatedPolicies(policies);
    }
  }, [allPoliciesQuery, parentData]);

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
    if (groupDefQuery?.isSuccess) {
      let editFields = [];
      let metadata = {};

      setFormItems(() => {
        switch (openedEntity) {
          case MetabenchRenderType.Custom:
            metadata = getGroupMetadata({
              entityDef: groupDefQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          default:
            return [];
        }
      });
    }
  }, [editedData, groupDefQuery, policyDefQuery, openedEntity, selectOptionsQuery]);

  const handleSubmit = (values: any) => {
    const policies = map(associatedPolicies, (e) => e?.id);
    const payload = { ...editedData, ...values, policies };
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

export default CustomModalForm;
