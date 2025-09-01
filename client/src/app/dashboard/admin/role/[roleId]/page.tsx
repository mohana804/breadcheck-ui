'use client';

import React, { useCallback, useState } from 'react';

import { Flex, theme } from 'antd';
import { includes } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import { getAdminRouteNameByType } from '@/components/admin/adminHelper';
import AdminLayout from '@/components/admin/AdminLayout';
import GroupRelationTable from '@/components/admin/group/GroupRelationTable';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getRoleMetadata } from '@/components/common/metadata/admin';
import ScrollSpy from '@/components/common/ScrollSpy';
import { AppDefaults } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetRbacObjectByIdQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

type Props = { params: Params };

const RoleDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { roleId } = params;
  const { token: themeToken } = theme.useToken();
  const { entityPermission } = usePermissions(EntityNames.Rbac.role);

  const [modalState, setModalState] = useState<{ entity: AdminRenderType; mode: Mode; data?: any }>();
  const [sections] = useState<any[]>([AdminRenderType.Role, AdminRenderType.Policy]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.role,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const roleByIdQuery = useGetRbacObjectByIdQuery({ id: roleId, pathName: ApiPathNames.Rbac.role }, { skip: !roleId });

  const handleActionRole = (mode: Mode) => {
    setModalState({ mode, entity: AdminRenderType.Role, data: roleByIdQuery.data });
  };

  const handleAddChild = (tab: AdminRenderType) => {
    setModalState({ mode: Mode.Create, entity: tab, data: null });
  };

  const handleViewRow = (id: string, tab: AdminRenderType) =>
    // router.push(`${pathname}/${tab}/${id}?roleName=${roleByIdQuery?.data?.name}`);
    router.push(`${getAdminRouteNameByType({ type: tab })}/${id}`);

  const handleActionRelatedEntity = (data: any, tab: AdminRenderType, mode: Mode) => {
    if (data) setModalState({ mode, entity: tab, data });
  };
  const handleCloseModal = () => setModalState(undefined);

  const getActions = useCallback(
    (common: any) => {
      const actions = [];
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleActionRole(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleActionRole(Mode.Delete)));
      }
      return actions;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entityPermission?.permissionTypes]
  );

  return (
    <>
      <AdminLayout
        headingProps={{
          title: roleByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/admin/role'),
          breadcrumb: [{ title: 'Role', href: '/dashboard/admin/role' }, { title: roleByIdQuery.data?.name }],
          ...(!includes(AppDefaults.Roles, roleByIdQuery.data?.name) && { iconButtons: getActions })
        }}
        error={roleByIdQuery.error}
        onReload={roleByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            initialSection={searchParams.get('tab')}
            sections={sections}
            titles={['Details', AdminRenderType.Policy]}
          >
            {sections?.map((eachSect: any) => (
              <>
                {eachSect === AdminRenderType.Role && (
                  <>
                    {roleByIdQuery?.isError && (
                      <ErrorResult error={roleByIdQuery?.error} errorMessage="Error while fetching Role data!" />
                    )}
                    {roleByIdQuery?.isSuccess && (
                      <DetailRenderer
                        items={getRoleMetadata({ entityDef: entityDefQuery.data })}
                        numCols={3}
                        objectDetail={roleByIdQuery?.data}
                        selectionMap={selectOptionsQuery?.data}
                      />
                    )}
                  </>
                )}

                {eachSect !== AdminRenderType.Role && (
                  <GroupRelationTable
                    key={eachSect}
                    onView={handleViewRow}
                    onEdit={handleActionRelatedEntity}
                    onDelete={handleActionRelatedEntity}
                    parentData={roleByIdQuery?.data}
                    relatedEntityType={eachSect}
                    onAddRelatedEntity={handleAddChild}
                  />
                )}
              </>
            ))}
          </ScrollSpy>
        </Flex>
      </AdminLayout>
    </>
  );
};

export default RoleDetail;
