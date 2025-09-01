'use client';

import React, { useCallback, useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import { getAdminRouteNameByType } from '@/components/admin/adminHelper';
import AdminLayout from '@/components/admin/AdminLayout';
import GroupRelationTable from '@/components/admin/group/GroupRelationTable';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getGroupMetadata } from '@/components/common/metadata/admin';
import ScrollSpy from '@/components/common/ScrollSpy';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetRbacObjectByIdQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IGroup } from '@/types/admin/group';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

type Props = { params: Params };

const GroupDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { groupId } = params;
  const { token: themeToken } = theme.useToken();
  const { entityPermission } = usePermissions(EntityNames.Rbac.group);

  const [modalState, setModalState] = useState<{ entity: AdminRenderType; mode: Mode; data?: IGroup }>();
  const [sections] = useState<string[]>([AdminRenderType.Group, AdminRenderType.Policy]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.group,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const groupByIdQuery = useGetRbacObjectByIdQuery(
    { id: groupId, pathName: ApiPathNames.Rbac.group },
    { skip: !groupId }
  );

  const handleActionGroup = (mode: Mode) => {
    setModalState({ mode, entity: AdminRenderType.Group, data: groupByIdQuery.data });
  };

  const handleAddChild = (tab: AdminRenderType) => {
    setModalState({ mode: Mode.Create, entity: tab, data: undefined });
  };

  const handleViewRow = (id: string, tab: AdminRenderType) =>
    router.push(`${getAdminRouteNameByType({ type: tab })}/${id}`);

  const handleActionRelatedEntity = (data: any, tab: AdminRenderType, mode: Mode) => {
    if (data) setModalState({ mode, entity: tab, data });
  };

  const handleCloseModal = () => setModalState(undefined);

  const getActions = useCallback(
    (common: any) => {
      const actions = [];
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleActionGroup(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleActionGroup(Mode.Delete)));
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
          title: groupByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/admin/group'),
          breadcrumb: [{ title: 'Group', href: '/dashboard/admin/group' }, { title: groupByIdQuery?.data?.name }],
          iconButtons: getActions
        }}
        error={groupByIdQuery.error}
        onReload={groupByIdQuery.refetch}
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
                {eachSect === AdminRenderType.Group && (
                  <DetailRenderer
                    items={getGroupMetadata({ entityDef: entityDefQuery?.data })}
                    numCols={3}
                    objectDetail={groupByIdQuery?.data}
                    selectionMap={selectOptionsQuery?.data}
                  />
                )}

                {eachSect !== AdminRenderType.Group && (
                  <GroupRelationTable
                    key={eachSect}
                    onView={handleViewRow}
                    onEdit={handleActionRelatedEntity}
                    onDelete={handleActionRelatedEntity}
                    parentData={groupByIdQuery?.data}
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

export default GroupDetail;
