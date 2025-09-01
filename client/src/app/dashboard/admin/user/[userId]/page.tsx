'use client';

import React, { useCallback, useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import { getAdminRouteNameByType } from '@/components/admin/adminHelper';
import AdminLayout from '@/components/admin/AdminLayout';
import TeamHierarchy from '@/components/admin/user/UserHierarchy';
import UserRelationTable from '@/components/admin/user/UserRelationTable';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getUserMetadata } from '@/components/common/metadata/admin';
import ScrollSpy from '@/components/common/ScrollSpy';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetRbacObjectByIdQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IUser } from '@/types/admin/user';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

type Props = { params: Params };

const UserDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userId } = params;
  const { token: themeToken } = theme.useToken();
  const { entityPermission } = usePermissions(EntityNames.Rbac.user);

  const [showHierarchy, setShowHierarchy] = useState<boolean>(false);
  const [modalState, setModalState] = useState<{
    entity: AdminRenderType;
    mode: Mode;
    data?: IUser;
    parentEntity: 'user';
    parentData: undefined;
  }>();
  const [sections] = useState<any[]>([
    AdminRenderType.User,
    AdminRenderType.Group,
    AdminRenderType.Policy,
    AdminRenderType.Role,
    AdminRenderType.CustomerTeam,
    AdminRenderType.History
    //AdminRenderType.Territory
  ]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.user,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const userByIdQuery = useGetRbacObjectByIdQuery({ id: userId, pathName: ApiPathNames.Rbac.user }, { skip: !userId });

  const handleActionUser = (mode: Mode) => {
    setModalState({
      mode,
      entity: AdminRenderType.User,
      data: userByIdQuery.data,
      parentEntity: 'user',
      parentData: undefined
    });
  };

  const handleAddRelatedEntity = (tab: AdminRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: tab,
      data: undefined,
      parentEntity: 'user',
      parentData: userByIdQuery.data
    });
  };

  const handleViewRow = (id: string, tab: AdminRenderType) =>
    router.push(`${getAdminRouteNameByType({ type: tab })}/${id}`);

  const handleActionRelatedEntity = (data: any, tab: AdminRenderType, mode: Mode) => {
    if (data) setModalState({ mode, entity: tab, data, parentEntity: 'user', parentData: undefined });
  };

  const handleCloseModal = () => setModalState(undefined);

  const getActions = useCallback(
    (common: any) => {
      const actions = [];
      actions.push(common.onGraph(() => setShowHierarchy((prev) => !prev)));
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleActionUser(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleActionUser(Mode.Delete)));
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
          title: userByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/admin/user'),
          breadcrumb: [{ title: 'Users', href: '/dashboard/admin/user' }, { title: userByIdQuery.data?.name }],
          iconButtons: getActions
        }}
        error={userByIdQuery.error}
        onReload={userByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        {showHierarchy ? (
          <TeamHierarchy userId={userId} />
        ) : (
          <Flex vertical gap={themeToken.padding} className="h-full">
            <ScrollSpy
              initialSection={searchParams?.get('tab')}
              sections={sections}
              titles={[
                'Details',
                AdminRenderType.Group,
                AdminRenderType.Policy,
                AdminRenderType.Role,
                AdminRenderType.CustomerTeam,
                AdminRenderType.History
                //AdminRenderType.Territory
              ]}
            >
              {sections?.map((eachSect: any) => (
                <>
                  {eachSect === AdminRenderType.User && (
                    <>
                      {userByIdQuery?.isError && (
                        <ErrorResult error={userByIdQuery?.error} errorMessage="Error while fetching User data!" />
                      )}
                      {userByIdQuery?.isSuccess && (
                        <DetailRenderer
                          items={getUserMetadata({ entityDef: entityDefQuery?.data })}
                          numCols={3}
                          objectDetail={userByIdQuery?.data}
                          selectionMap={selectOptionsQuery?.data}
                        />
                      )}
                    </>
                  )}

                  {eachSect !== AdminRenderType.User && (
                    <UserRelationTable
                      key={eachSect}
                      onAddRelatedEntity={handleAddRelatedEntity}
                      onView={handleViewRow}
                      onEdit={handleActionRelatedEntity}
                      onDelete={handleActionRelatedEntity}
                      user={userByIdQuery?.data}
                      relatedEntityType={eachSect}
                    />
                  )}
                </>
              ))}
            </ScrollSpy>
          </Flex>
        )}
      </AdminLayout>
    </>
  );
};

export default UserDetail;
