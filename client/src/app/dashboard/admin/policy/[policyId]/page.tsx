'use client';

import React, { useCallback, useState } from 'react';

import { Flex, theme } from 'antd';
import { includes } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import AdminLayout from '@/components/admin/AdminLayout';
import PolicyRelationTable from '@/components/admin/policy/PolicyRelationTable';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getPolicyMetadata } from '@/components/common/metadata/admin';
import ScrollSpy from '@/components/common/ScrollSpy';
import { AppDefaults } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetRbacObjectByIdQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

type Props = { params: Params };

const PolicyDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();

  const searchParams = useSearchParams();
  const { policyId } = params;

  const { token: themeToken } = theme.useToken();
  const { entityPermission } = usePermissions(EntityNames.Rbac.policy);

  const [modalState, setModalState] = useState<{ entity: AdminRenderType; mode: Mode; data?: any }>();
  const [sections] = useState<any[]>([AdminRenderType.Details, AdminRenderType.Resource]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.resources,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const policyByIdQuery = useGetRbacObjectByIdQuery(
    { id: policyId, pathName: ApiPathNames.Rbac.policy },
    { skip: !policyId }
  );

  const handleActionPolicy = (mode: Mode) => {
    setModalState({ mode, entity: AdminRenderType.Policy, data: policyByIdQuery.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  const getActions = useCallback(
    (common: any) => {
      const actions = [];
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleActionPolicy(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleActionPolicy(Mode.Delete)));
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
          title: policyByIdQuery.data?.name,
          onBack: () => router.push('/dashboard/admin/policy'),
          breadcrumb: [{ title: 'Policy', href: '/dashboard/admin/policy' }, { title: policyByIdQuery.data?.name }],
          ...(!includes(AppDefaults.Policies, policyByIdQuery.data?.name) && { iconButtons: getActions })
        }}
        error={policyByIdQuery.error}
        onReload={policyByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            initialSection={searchParams.get('tab')}
            sections={sections}
            titles={['Details', AdminRenderType.Resource]}
          >
            {sections?.map((eachSect: any) => (
              <>
                {eachSect === AdminRenderType.Details && (
                  <>
                    {policyByIdQuery?.isError && (
                      <ErrorResult error={policyByIdQuery?.error} errorMessage="Error while fetching Policy data!" />
                    )}
                    {policyByIdQuery?.isSuccess && (
                      <DetailRenderer
                        items={getPolicyMetadata({ entityDef: entityDefQuery?.data })}
                        numCols={3}
                        objectDetail={policyByIdQuery?.data}
                        selectionMap={selectOptionsQuery?.data}
                      />
                    )}
                  </>
                )}

                {eachSect !== AdminRenderType.Details && (
                  <PolicyRelationTable key={eachSect} parentData={policyByIdQuery?.data} relatedEntityType={eachSect} />
                )}
              </>
            ))}
          </ScrollSpy>
        </Flex>
      </AdminLayout>
    </>
  );
};

export default PolicyDetail;
