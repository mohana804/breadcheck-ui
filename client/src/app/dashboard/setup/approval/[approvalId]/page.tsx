'use client';
import React, { useEffect, useState } from 'react';

import { find } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import {
  getApprovalCriteriaMetadata,
  getApprovalProcessMetadata,
  getProcessStepMetadata
} from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import {
  useGetAllRbacObjectsQuery,
  useGetApprovalStepsByProcessIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { SetupRenderType } from '@/types/setup';

const ApprovalProcessDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();

  const approvalProcessByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.approvalProcess}/${params.approvalId}` },
    { skip: !params.approvalId }
  );
  const { data: allProcessSteps, refetch: refetchSteps } = useGetApprovalStepsByProcessIdQuery(params.approvalId, {
    skip: !params.approvalId
  });
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const allRolesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.role });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.approvalProcess,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const [allFields, setAllFields] = useState<any>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();

  useEffect(() => {
    if (entityDefQuery.isSuccess && selectOptionsQuery.isSuccess) {
      const fields = [
        ...getApprovalProcessMetadata({ entityDef: entityDefQuery?.data, selectionMap: selectOptionsQuery.data }),
        ...getApprovalCriteriaMetadata({ entityDef: entityDefQuery?.data, selectionMap: selectOptionsQuery.data })
      ];
      setAllFields(fields.filter((field) => field.isViewable));
    }
  }, [entityDefQuery, selectOptionsQuery]);

  const handleRefetch = () => {
    approvalProcessByIdQuery?.refetch();
    refetchSteps();
  };

  const handleActionApproval = (mode: Mode) => {
    setModalState({ mode, data: approvalProcessByIdQuery.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{
        title: approvalProcessByIdQuery.data?.name,
        onBack: () => router.push('/dashboard/setup/approval'),
        entityName: EntityNames.Setup.approvalProcess,
        breadcrumb: [
          { title: 'Approvals', href: '/dashboard/setup/approval' },
          { title: approvalProcessByIdQuery.data?.name }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionApproval(Mode.Edit)),
          common.onDelete(() => handleActionApproval(Mode.Delete))
        ]
      }}
      error={approvalProcessByIdQuery.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.Approval } : undefined}
      onCloseModal={handleCloseModal}
    >
      <div className="h-full">
        <ScrollSpy sections={['Detail', 'Steps']} titles={['Details', 'Steps']}>
          {[
            <DetailRenderer
              key="Approval-detail-renderer"
              items={allFields}
              numCols={3}
              objectDetail={{
                ...approvalProcessByIdQuery.data,
                ...approvalProcessByIdQuery.data?.entryCriteria,
                entryCriteria: `${approvalProcessByIdQuery.data?.entryCriteria?.object}.${approvalProcessByIdQuery.data?.entryCriteria?.field} ${approvalProcessByIdQuery.data?.entryCriteria?.operator} ${approvalProcessByIdQuery.data?.entryCriteria?.value} `
              }}
              selectionMap={selectOptionsQuery?.data}
            />,
            <Table
              key="process-steps-table"
              table={{
                rowData: allProcessSteps?.map((step: any) => ({
                  ...step.entryCriteria,
                  ...step,
                  stepCriteria: `${step.entryCriteria.object}.${step.entryCriteria.field} ${step.entryCriteria.operator} ${step.entryCriteria.value} `,
                  roleId: find(allRolesQuery?.data, (r) => r.id === step?.approvers?.roleId)?.name,
                  userId: find(allUsersQuery?.data, (u) => u.id === step?.approvers?.userId)?.name
                })),
                columnDefs: mapTableColumns({
                  fields: getProcessStepMetadata({
                    entityDef: entityDefQuery?.data,
                    selectionMap: selectOptionsQuery.data
                  }),
                  selectionMap: selectOptionsQuery?.data
                })
              }}
            />
          ]}
        </ScrollSpy>
      </div>
    </CommonSetupLayout>
  );
};

export default ApprovalProcessDetail;
