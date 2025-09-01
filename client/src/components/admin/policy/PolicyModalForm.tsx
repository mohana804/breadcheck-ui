'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { each, filter, find, isEmpty, map, omit } from 'lodash';

import { getPolicyFields } from '@/components/common/metadata/admin';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import {
  useGetAllCrmObjectsQuery,
  useGetAllRbacObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { selection_policy_rsrc_cond } from '@/types/admin/policy';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { mapFormTags } from '@/utils/tag';

import PolicyResources from './PolicyResources';

type Props = {
  editedData: any;
  isUpserting?: boolean;
  mode?: Mode;
  open: boolean;
  policy?: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const PolicyModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, isUpserting, mode, open, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const policyDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.policy,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const allTagsQuery = useGetAllTagsQuery({});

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
    if (policyDefQuery?.isSuccess) {
      const ownerOptions = map(allUsersQuery?.data, (user) => {
        return { id: user?.id, name: user?.name };
      });
      const metadata = getPolicyFields({
        ownerOptions,
        selectOptions: selectOptionsQuery?.data,
        type: 'detailForm',
        tagOptions: allTagsQuery?.data
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);

      setFormItems(editFields);
    }
  }, [allTagsQuery, allUsersQuery, editedData, policyDefQuery, selectOptionsQuery]);

  const mapUserName = (user: any) => {
    return `${user?.firstName || ''} ${user?.lastName || ''}`;
  };

  const allAccountsQuery = useGetAllCrmObjectsQuery({
    type: crm_types.accounts,
    page: 0,
    size: 100
  });

  const handleSubmit = () => {
    const resourceFields = form.getFieldValue('resources');
    const mappedRsrcFields: any = [];
    each(resourceFields, (eachFld) => {
      const mappedConditions: any = {};
      each(eachFld?.conditions, (eachCond) => {
        switch (eachCond?.condition?.toString()?.toLowerCase()) {
          case selection_policy_rsrc_cond.always:
          case selection_policy_rsrc_cond.ip:
          case selection_policy_rsrc_cond.region:
          default:
            mappedConditions[eachCond?.condition] = eachCond?.value;
            break;
          case selection_policy_rsrc_cond.account:
            mappedConditions[eachCond?.condition] = eachCond?.value;
            if (eachCond?.value) {
              const found = find(allAccountsQuery?.data?.data, (e) => e?.id === eachCond?.value);
              mappedConditions.accountName = found?.name;
            }
            break;
          case selection_policy_rsrc_cond.time:
            mappedConditions.startTime = eachCond?.value[0].format('HH:mm');
            mappedConditions.endTime = eachCond?.value[1].format('HH:mm');
            break;
        }
      });
      mappedRsrcFields.push({ ...eachFld, conditions: mappedConditions });
    });

    const formValues = omit(form.getFieldsValue(), ['resources']);
    const payload: any = {
      ...formValues,
      associatedResource: mappedRsrcFields,
      id: editedData?.id ?? null,
      tags: mapFormTags(allTagsQuery?.data, formValues?.tags)
    };

    if (!isEmpty(allUsersQuery?.data) && formValues?.ownerId) {
      const foundUser = find(allUsersQuery?.data, (ea) => ea?.id === formValues?.ownerId);
      payload.ownerName = mapUserName(foundUser);
    }
    onSubmit({ ...payload });
  };

  return (
    <ModalForm
      title={generateModalTitle(['Permission Policy', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      onCancel={onClose}
      onSubmit={handleSubmit}
      submitting={isUpserting}
    >
      <div>
        <PolicyResources editedData={editedData} policyForm={form} />
      </div>
    </ModalForm>
  );
};

export default PolicyModalForm;
