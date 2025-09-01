'use client';
import React, { useEffect, useState } from 'react';

import { startCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getUomMetadata } from '@/components/common/metadata/setup/uom';
import ScrollSpy from '@/components/common/ScrollSpy';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { SetupRenderType } from '@/types/setup';

const UoMDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();

  const uomById = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.unitOfMeasure}/${params.uomId}` },
    { skip: !params.uomId }
  );

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.approvalProcess,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const [allFields, setAllFields] = useState<any>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();

  useEffect(() => {
    if (entityDefQuery.isSuccess && selectOptionsQuery.isSuccess) {
      const fields = getUomMetadata({ entityDef: entityDefQuery.data });
      setAllFields(fields.filter((field) => field.isViewable));
    }
  }, [entityDefQuery, selectOptionsQuery]);

  const handleRefetch = () => {
    uomById.refetch();
  };

  const handleActionApproval = (mode: Mode) => {
    setModalState({ mode, data: uomById.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{
        title: uomById.data?.name,
        onBack: () => router.push('/dashboard/setup/approval'),
        entityName: EntityNames.Setup.unitOfMeasure,
        breadcrumb: [
          { title: startCase(EntityNames.Setup.unitOfMeasure), href: '/dashboard/setup/uom' },
          { title: uomById.data?.name }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionApproval(Mode.Edit)),
          common.onDelete(() => handleActionApproval(Mode.Delete))
        ]
      }}
      error={uomById.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.UnitOfMeasure } : undefined}
      onCloseModal={handleCloseModal}
    >
      <div className="h-full">
        <ScrollSpy sections={['Detail']} titles={['Details']}>
          {[
            <DetailRenderer
              key="Approval-detail-renderer"
              items={allFields}
              numCols={3}
              objectDetail={{ ...uomById.data }}
              selectionMap={selectOptionsQuery?.data}
            />
          ]}
        </ScrollSpy>
      </div>
    </CommonSetupLayout>
  );
};

export default UoMDetail;
