'use client';

import React, { useCallback, useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getCustomerTeamMetadata } from '@/components/common/metadata/admin';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetRbacObjectByIdQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IGroup } from '@/types/admin/group';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

type Props = { params: Params };
const CustomerTeamDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = params;
  const { token: themeToken } = theme.useToken();
  const { entityPermission } = usePermissions(EntityNames.Rbac.group);

  const [modalState, setModalState] = useState<{ entity: AdminRenderType; mode: Mode; data?: IGroup }>();
  const [sections] = useState<string[]>([
    AdminRenderType.ContractTeam,
    'Associated Approvers',
    'Associated Account Managers'
  ]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.customerTeam,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const byIdQuery = useGetRbacObjectByIdQuery({ id: id, pathName: ApiPathNames.Rbac.customerTeam }, { skip: !id });

  const handleAction = (mode: Mode) => {
    const _data = { ...byIdQuery.data };
    delete _data?.createdDate;
    delete _data?.lastModifiedDate;
    setModalState({ mode, entity: AdminRenderType.CustomerTeam, data: _data });
  };

  const handleCloseModal = () => setModalState(undefined);

  const getActions = useCallback(
    (common: any) => {
      const actions = [];
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleAction(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleAction(Mode.Delete)));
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
          title: byIdQuery.data?.name,
          onBack: () => router.push(RouteNames.Rbac.manage_ct),
          breadcrumb: [{ title: 'Manage CT', href: RouteNames.Rbac.manage_ct }, { title: byIdQuery?.data?.name }],
          iconButtons: getActions
        }}
        error={byIdQuery.error}
        onReload={byIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            initialSection={searchParams?.get('tab')}
            sections={sections}
            titles={['Details', 'Associated Approvers', 'Associated Account Managers']}
          >
            {sections?.map((eachSect: any) => (
              <>
                {eachSect === AdminRenderType.ContractTeam && (
                  <DetailRenderer
                    items={getCustomerTeamMetadata({ entityDef: entityDefQuery?.data })}
                    numCols={3}
                    objectDetail={byIdQuery?.data}
                    selectionMap={selectOptionsQuery?.data}
                  />
                )}

                {eachSect === 'Associated Approvers' && (
                  <Table
                    loading={byIdQuery.isLoading}
                    table={{
                      columnDefs: mapTableColumns({
                        fields: [
                          {
                            cellClass: 'name-cell',
                            name: 'name',
                            type: FieldDataTypes.input,
                            hide: false,
                            isEditable: false,
                            rules: [{ required: true }],
                            isViewable: true,
                            label: 'Name',
                            minWidth: 210,
                            span: 12
                          },
                          {
                            cellClass: 'cell',
                            name: 'createdBy',
                            type: FieldDataTypes.input,
                            hide: false,
                            isEditable: false,
                            isViewable: true,
                            label: 'Created By',
                            span: 12
                          },
                          {
                            cellClass: 'cell',
                            name: 'createdDate',
                            type: FieldDataTypes.date,
                            hide: false,
                            canFilter: true,
                            isEditable: false,
                            isViewable: true,
                            isViewableOnModal: true,
                            label: 'Created Date',
                            span: 12,
                            tagColor: 'green'
                          }
                        ],
                        onView: (id: string) => router.replace(`admin/user/${id}`)
                      }),
                      rowData: byIdQuery?.data?.associatedApprovedUserDetails ?? []
                    }}
                  />
                )}

                {eachSect === 'Associated Account Managers' && (
                  <Table
                    loading={byIdQuery.isLoading}
                    table={{
                      columnDefs: mapTableColumns({
                        fields: [
                          {
                            cellClass: 'name-cell',
                            name: 'name',
                            type: FieldDataTypes.input,
                            hide: false,
                            isEditable: false,
                            rules: [{ required: true }],
                            isViewable: true,
                            label: 'Name',
                            minWidth: 210,
                            span: 12
                          },
                          {
                            cellClass: 'cell',
                            name: 'createdBy',
                            type: FieldDataTypes.input,
                            hide: false,
                            isEditable: false,
                            isViewable: true,
                            label: 'Created By',
                            span: 12
                          },
                          {
                            cellClass: 'cell',
                            name: 'createdDate',
                            type: FieldDataTypes.date,
                            hide: false,
                            canFilter: true,
                            isEditable: false,
                            isViewable: true,
                            isViewableOnModal: true,
                            label: 'Created Date',
                            span: 12,
                            tagColor: 'green'
                          }
                        ],
                        onView: (id: string) => router.replace(`admin/user/${id}`)
                      }),
                      rowData: byIdQuery?.data?.associatedAccountManagerDetails ?? []
                    }}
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

export default CustomerTeamDetail;
