'use client';
import React, { useContext, useEffect, useState } from 'react';

import { Form as AntForm, Flex, Tabs } from 'antd';
import dayjs from 'dayjs';
import { each, filter, has, includes, map } from 'lodash';
import { useDispatch } from 'react-redux';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getUserMetadata } from '@/components/common/metadata/admin';
import { generateModalTitle } from '@/components/common/modal/helper';
import { getColumn } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import { Text } from '@/components/custom/Typography';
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
import { IGroup } from '@/types/admin/group';
import { IPolicy } from '@/types/admin/policy';
import { IRole } from '@/types/admin/role';
import { UserLayoutType } from '@/types/admin/user';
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

const dateFields: string[] = [];

const UserModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, isUpserting, mode, open, onClose, onSubmit } = props;

  const [layoutType, setLayoutType] = useState<UserLayoutType>(UserLayoutType.General);
  const [form] = AntForm.useForm<any>();
  const dispatch = useDispatch();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [allGroupOptions, setAllGroupOptions] = useState<IGroup[]>([]);
  const [allRoleOptions, setAllRoleOptions] = useState<IRole[]>([]);
  const [allPolicyOptions, setAllPolicyOptions] = useState<IPolicy[]>([]);
  const [allCTs, setAllCTs] = useState<IPolicy[]>([]);
  // const [allTerritoryOptions, setAllTerritoryOptions] = useState<any>([]);
  const [associatedGroups, setAssociatedGroups] = useState<any>([]);
  const [associatedRoles, setAssociatedRoles] = useState<any>([]);
  const [associatedPolicies, setAssociatedPolicies] = useState<any>([]);
  const [associatedCTs, setAssociatedCTs] = useState<any>([]);
  const [associatedTerritories, setAssociatedTerritories] = useState<any>([]);

  const { setPermissions } = useContext(PermissionsContext);

  const groupDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.group,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const policyDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.policy,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const roleDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.role,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const userDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Rbac.user,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    { skip: mode === undefined }
  );
  const allCTsQuery = useGetAllRbacObjectsQuery({
    pathName: ApiPathNames.Rbac.customerTeam
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });

  const allGroupsQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.group });
  const allRolesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.role });
  const allPoliciesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.policy });
  const allTagsQuery = useGetAllTagsQuery({});
  const [fetchRefreshToken] = useRefreshTokenMutation();

  useEffect(() => {
    if (allGroupsQuery?.isSuccess) {
      setAllGroupOptions(allGroupsQuery?.data);
      const groups = filter(allGroupsQuery?.data, (r) => includes(editedData?.groups, r?.id));
      setAssociatedGroups(groups);
    }
  }, [allGroupsQuery, editedData]);

  useEffect(() => {
    if (allRolesQuery?.isSuccess) {
      setAllRoleOptions(allRolesQuery?.data);
      const roles = filter(allRolesQuery?.data, (r) => includes(editedData?.roles, r?.id));
      setAssociatedRoles(roles);
    }
  }, [allRolesQuery, editedData]);

  useEffect(() => {
    if (allPoliciesQuery?.isSuccess) {
      setAllPolicyOptions(allPoliciesQuery?.data);
      const policies = filter(allPoliciesQuery?.data, (r) => includes(editedData?.policies, r?.id));
      setAssociatedPolicies(policies);
    }
  }, [allPoliciesQuery, editedData]);

  useEffect(() => {
    if (allCTsQuery?.isSuccess) {
      setAllCTs(allCTsQuery?.data);
      const cts = filter(allCTsQuery?.data, (r) => includes(editedData?.associatedCustomerTeams, r?.id));
      setAssociatedCTs(cts);
    }
  }, [allCTsQuery, editedData]);

  useEffect(() => {
    if (selectOptionsQuery?.isSuccess) {
      const territories = map(selectOptionsQuery?.data['territory'], (territory) => ({
        id: territory.id,
        name: territory.displayName
      }));
      // setAllTerritoryOptions(territories);
      setAssociatedTerritories(filter(territories, (territory) => includes(editedData?.territories, territory.name)));
    }
  }, [selectOptionsQuery, editedData]);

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

  useEffect(() => {
    if (userDefQuery?.isSuccess) {
      const metadata = getUserMetadata({
        entityDef: userDefQuery?.data,
        ownerOptions: [],
        selectionMap: selectOptionsQuery?.data,
        userOptions: allUsersQuery?.data,
        tagOptions: allTagsQuery?.data
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allTagsQuery,
    editedData,
    groupDefQuery,
    policyDefQuery,
    roleDefQuery,
    userDefQuery,
    selectOptionsQuery,
    allUsersQuery
  ]);

  const handleSubmit = async () => {
    await form.validateFields();
    const values = form.getFieldsValue();
    const groups = map(associatedGroups, (e) => e?.id);
    const policies = map(associatedPolicies, (e) => e?.id);
    const roles = map(associatedRoles, (e) => e?.id);
    const territories = map(associatedTerritories, (e) => e?.name);
    const cts = map(associatedCTs, (e) => e?.id);
    const payload = {
      ...editedData,
      ...values,
      groups,
      policies,
      roles,
      territories,
      associatedCustomerTeams: cts,
      tags: mapFormTags(allTagsQuery?.data, values?.tags)
    };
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

  // const scrollToSection = (sectionId: string) => {
  //   const section = document.getElementById(sectionId);
  //   const container = document.querySelector('.section-wrapper') as HTMLElement;
  //   container.removeEventListener('scroll', handleScroll);
  //   if (section && container) {
  //     const offsetTop = section.offsetTop - container.offsetTop;
  //     container.scrollTo({
  //       behavior: 'smooth',
  //       top: offsetTop
  //     });
  //     setTimeout(() => {
  //       container.addEventListener('scroll', handleScroll);
  //     }, 1000);
  //   }
  // };

  // const handleScroll = () => {
  //   const container = document.querySelector('.section-wrapper') as HTMLElement;
  //   if (container) {
  //     // eslint-disable-next-line no-undef
  //     const sectionElements = document.querySelectorAll('.section') as NodeListOf<HTMLElement>;
  //     const scrollPosition = container.scrollTop;
  //     if (scrollPosition === 0) {
  //       setActiveSection('general');
  //       return;
  //     }
  //     if (
  //       scrollPosition + container.offsetHeight === container.scrollHeight ||
  //       scrollPosition + container.offsetHeight === container.scrollHeight - 1
  //     ) {
  //       setActiveSection('AssociatedTerritories');
  //       return;
  //     }
  //     sectionElements.forEach((section) => {
  //       const top = section.offsetTop - container.offsetTop - 30;
  //       const id = section.getAttribute('id');
  //       if (id) {
  //         if (scrollPosition >= top && scrollPosition < top + section.offsetHeight) {
  //           setActiveSection(id);
  //         } else if (scrollPosition + container.offsetHeight >= section.offsetTop + section.offsetHeight) {
  //           setActiveSection(id);
  //         }
  //       }
  //     });
  //   }
  // };

  return (
    <Modal
      open={open}
      title={generateModalTitle(['User', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      onCancel={onClose}
      onOk={handleSubmit}
      loading={isUpserting}
    >
      <Flex vertical gap={16}>
        {/* <Flex className="w-full h-[100px] px-[24px] rounded-lg" style={{ background: token.colorPrimaryBg }}>
          <StatusBar
            statuses={[
              { content: 'General', subContent: 'Provide basic information', icon: <AppstoreOutlined /> },
              { content: 'associatedGroups', subContent: 'Associated user to groups', icon: <GroupOutlined /> },
              { content: 'associatedRoles', subContent: 'Associated roles to user', icon: <UserSwitchOutlined /> },
              {
                content: 'associatedPolicies',
                subContent: 'Associated policies to user',
                icon: <FileDoneOutlined />
              },
              {
                content: 'associatedTerritories',
                subContent: 'Associated territories to user',
                icon: <AuditOutlined />
              }
            ]}
            activeStatus={activeSection}
            scrollToSection={scrollToSection}
          />
        </Flex> */}

        <Tabs
          className="[&_.ant-tabs-nav]:m-0 w-fit"
          size="small"
          activeKey={layoutType}
          onChange={(key) => setLayoutType(key as UserLayoutType)}
          items={Object.keys(UserLayoutType).map((layout) => ({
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
            {layoutType === UserLayoutType.General && (
              <>
                <Text level={1} className="node-description block pb-2">
                  Fill in this information
                </Text>
                <FormItemsRenderer fields={formItems} />
              </>
            )}
            {layoutType === UserLayoutType.AssociatedGroups && (
              <CommonDragDropGrids
                entityName="group"
                dragDropData={allGroupOptions}
                selectedRows={associatedGroups}
                setSelectedRows={setAssociatedGroups}
                uniqueFieldName="id"
                dropGridColumns={[getColumn('name', 'Associated Groups')]}
                sourceGridColumns={[getColumn('name', 'Available Groups')]}
              />
            )}
            {layoutType === UserLayoutType.AssociatedRoles && (
              <CommonDragDropGrids
                entityName="role"
                dragDropData={allRoleOptions}
                selectedRows={associatedRoles}
                setSelectedRows={setAssociatedRoles}
                uniqueFieldName="id"
                dropGridColumns={[getColumn('name', 'Associated Roles')]}
                sourceGridColumns={[getColumn('name', 'Available Roles')]}
              />
            )}
            {layoutType === UserLayoutType.AssociatedPolicies && (
              <CommonDragDropGrids
                entityName="policy"
                dragDropData={allPolicyOptions}
                selectedRows={associatedPolicies}
                setSelectedRows={setAssociatedPolicies}
                uniqueFieldName="id"
                dropGridColumns={[getColumn('name', 'Associated Policies')]}
                sourceGridColumns={[getColumn('name', 'Available Policies')]}
              />
            )}
            {layoutType === UserLayoutType.AssociatedCustomerTeams && (
              <CommonDragDropGrids
                entityName="customerTeam"
                dragDropData={allCTs}
                selectedRows={associatedCTs}
                setSelectedRows={setAssociatedCTs}
                uniqueFieldName="id"
                dropGridColumns={[getColumn('name', 'Associated Customer Teams')]}
                sourceGridColumns={[getColumn('name', 'Available Customer Teams')]}
              />
            )}
            {/* {layoutType === UserLayoutType.AssociatedTerritories && (
              <CommonDragDropGrids
                entityName="territory"
                dragDropData={allTerritoryOptions}
                selectedRows={associatedTerritories}
                setSelectedRows={setAssociatedTerritories}
                uniqueFieldName="id"
                dropGridColumns={[getColumn('name', 'Associated Territories')]}
                sourceGridColumns={[getColumn('name', 'Available Territories')]}
              />
            )} */}
            {/* {layoutType === UserLayoutType.AssociatedTerritories && (
              <CommonDragDropGrids
                entityName="territory"
                dragDropData={allTerritoryOptions}
                selectedRows={associatedTerritories}
                setSelectedRows={setAssociatedTerritories}
                uniqueFieldName="id"
                dropGridColumns={[getColumn('name', 'Associated Territories')]}
                sourceGridColumns={[getColumn('name', 'Available Territories')]}
              />
            )} */}
          </div>
        </AntForm>
      </Flex>
    </Modal>
  );
};

export default UserModalForm;
