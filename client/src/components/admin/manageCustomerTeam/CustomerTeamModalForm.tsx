/* eslint-disable no-unused-vars */
'use client';
import React, { useContext, useEffect, useState } from 'react';

import { Form as AntForm, Divider, Flex, Tabs } from 'antd';
import { filter, includes, map } from 'lodash';
import { useDispatch } from 'react-redux';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getCustomerTeamMetadata } from '@/components/common/metadata/admin';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { getColumn } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import { Text, Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { PermissionsContext } from '@/contexts/PermissionsContext';
import { mapEntityIcon } from '@/helpers/common/icon';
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
import { addSpacesString } from '@/utils/commonUtils';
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

enum LayoutType {
  General = 'General',
  AssociatedApprovers = 'AssociatedApprovers',
  AssociatedAccountManagers = 'AssociatedAccountManagers'
}

const CustomerTeamModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, isUpserting, mode, open, onClose, onSubmit } = props;
  const [layoutType, setLayoutType] = useState<LayoutType>(LayoutType.General);

  const [form] = AntForm.useForm<any>();
  const dispatch = useDispatch();
  const { setPermissions } = useContext(PermissionsContext);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [allUserOptions, setAllUserOptions] = useState<IPolicy[]>([]);
  const [associatedApprovers, setAssociatedApprovers] = useState<any>([]);
  const [associatedAccountManagers, setAassociatedAccountManagers] = useState<any>([]);

  const groupDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Rbac.group, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: mode === undefined }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const allTagsQuery = useGetAllTagsQuery({});

  useEffect(() => {
    if (allUsersQuery?.isSuccess) {
      setAllUserOptions(allUsersQuery?.data);
      const approvers = filter(allUsersQuery?.data, (r) => includes(editedData?.associatedApprovedUsers, r?.id));
      const managers = filter(allUsersQuery?.data, (r) => includes(editedData?.associatedAccountManagers, r?.id));
      setAssociatedApprovers(approvers);
      setAassociatedAccountManagers(managers);
    }
  }, [allUsersQuery, editedData]);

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
      const metadata = getCustomerTeamMetadata({
        entityDef: groupDefQuery?.data,
        tagOptions: allTagsQuery?.data
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
  }, [allTagsQuery, editedData, groupDefQuery, selectOptionsQuery]);

  const handleSubmit = async () => {
    await form.validateFields();
    const values = form.getFieldsValue();
    const approvedUsers = map(associatedApprovers, (e) => e?.id);
    const accountManagers = map(associatedAccountManagers, (e) => e?.id);
    const payload = {
      ...editedData,
      ...values,
      associatedApprovedUsers: approvedUsers,
      associatedAccountManagers: accountManagers,
      tags: mapFormTags(allTagsQuery?.data, values?.tags)
    };
    await onSubmit(payload);
    form.resetFields();
  };

  return (
    <>
      <Modal
        open={open}
        title={generateModalTitle(['Customer Team', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
        onCancel={onClose}
        onOk={handleSubmit}
        loading={isUpserting}
      >
        <Flex vertical gap={16}>
          <Tabs
            className="[&_.ant-tabs-nav]:m-0 w-fit"
            size="small"
            activeKey={layoutType}
            onChange={(key) => setLayoutType(key as LayoutType)}
            items={Object.keys(LayoutType).map((layout) => ({
              id: layout,
              key: layout,
              label: addSpacesString(layout),
              icon: mapEntityIcon({ entity: addSpacesString(layout), size: 12 })
            }))}
          />
          <AntForm
            form={form}
            layout="vertical"
            className="w-full"
            // onValuesChange={handleValuesChange}
          >
            <div className="h-[400px] mb-3">
              {layoutType === LayoutType.General && (
                <>
                  <Text level={1} className="node-description block pb-2">
                    Fill in this information
                  </Text>
                  <FormItemsRenderer fields={formItems} />
                </>
              )}
              {layoutType === LayoutType.AssociatedApprovers && (
                <CommonDragDropGrids
                  entityName="customer team"
                  dragDropData={allUserOptions}
                  selectedRows={associatedApprovers}
                  setSelectedRows={setAssociatedApprovers}
                  uniqueFieldName="id"
                  dropGridColumns={[getColumn('name', 'Associated Approvers')]}
                  sourceGridColumns={[getColumn('name', 'Available Approvers')]}
                />
              )}
              {layoutType === LayoutType.AssociatedAccountManagers && (
                <CommonDragDropGrids
                  entityName="customer team"
                  dragDropData={allUserOptions}
                  selectedRows={associatedAccountManagers}
                  setSelectedRows={setAassociatedAccountManagers}
                  uniqueFieldName="id"
                  dropGridColumns={[getColumn('name', 'Associated Account Managers')]}
                  sourceGridColumns={[getColumn('name', 'Available Account Managers')]}
                />
              )}
            </div>
          </AntForm>
        </Flex>
      </Modal>
    </>
  );
};

export default CustomerTeamModalForm;
