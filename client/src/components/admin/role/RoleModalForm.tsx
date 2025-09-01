'use client';
import React, { useContext, useEffect, useState } from 'react';

import { Form as AntForm, Divider } from 'antd';
import { filter, includes, map } from 'lodash';
import { useDispatch } from 'react-redux';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { getRoleMetadata } from '@/components/common/metadata/admin';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { getColumn } from '@/components/common/table/tableHelper';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { PermissionsContext } from '@/contexts/PermissionsContext';
import {
  useGetAllRbacObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useRefreshTokenMutation
} from '@/redux/actions';
import rbacAPI from '@/redux/actions/rbacAPI';
import { IPolicy } from '@/types/admin/policy';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { getLocalStorage } from '@/utils/localStorage';
import { mapFormTags } from '@/utils/tag';

type Props = {
  editedData: any;
  isUpserting?: boolean;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const RoleModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, isUpserting, mode, open, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();
  const dispatch = useDispatch();
  const { setPermissions } = useContext(PermissionsContext);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [allPolicyOptions, setAllPolicyOptions] = useState<IPolicy[]>([]);
  const [associatedPolicies, setAssociatedPolicies] = useState<any>([]);
  const [fetchRefreshToken] = useRefreshTokenMutation();

  const roleDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Rbac.role,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    { skip: mode === undefined }
  );
  const policyDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.policy,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allPoliciesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.policy });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTagsQuery = useGetAllTagsQuery({});

  useEffect(() => {
    if (allPoliciesQuery?.isSuccess) {
      setAllPolicyOptions(allPoliciesQuery?.data);
      const policies = filter(allPoliciesQuery?.data, (r) => includes(editedData?.policies, r?.id));
      setAssociatedPolicies(policies);
    }
  }, [allPoliciesQuery, editedData]);

  useEffect(() => {
    if (roleDefQuery?.isSuccess) {
      const metadata = getRoleMetadata({
        entityDef: roleDefQuery?.data,
        selectionMap: selectOptionsQuery?.data,
        tagOptions: allTagsQuery?.data
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
  }, [allTagsQuery, editedData, policyDefQuery, roleDefQuery, selectOptionsQuery]);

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

  const handleSubmit = async (values: any) => {
    const policies = map(associatedPolicies, (e) => e?.id);
    const payload = { ...editedData, ...values, policies, tags: mapFormTags(allTagsQuery?.data, values?.tags) };
    await onSubmit(payload);
    await fetchRefreshToken({ refreshToken: getLocalStorage('refreshToken') });
    const permissionRes: any = await dispatch(
      rbacAPI.endpoints.getPermissionsByUserId.initiate(undefined, { forceRefetch: true })
    );

    if (permissionRes?.isSuccess) {
      setPermissions(permissionRes?.data?.permissions);
    }
    form.resetFields();
  };

  return (
    <ModalForm
      title={generateModalTitle(['Role', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      fields={formItems}
      form={form}
      mode={mode}
      open={open}
      onCancel={onClose}
      onSubmit={handleSubmit}
      submitting={isUpserting}
    >
      <Divider />
      <Title className="mb-2">
        <b>Associated Policies</b>
      </Title>
      <div className="h-[400px] mb-3">
        <CommonDragDropGrids
          entityName="group"
          dragDropData={allPolicyOptions}
          selectedRows={associatedPolicies}
          setSelectedRows={setAssociatedPolicies}
          uniqueFieldName="id"
          dropGridColumns={[getColumn('name', 'Associated Policies')]}
          sourceGridColumns={[getColumn('name', 'Available Policies')]}
        />
      </div>
    </ModalForm>
  );
};

export default RoleModalForm;
