'use client';
import React, { useState } from 'react';

import { isEmpty, map } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import DatasetHeaderLayout from '@/components/dataset/DatasetHeaderLayout';
import { getBoMMatchingRuleMetadata, getBoMMetadata } from '@/components/dataset/metadata/bomMetaData';
import { ApiPathNames } from '@/constants/entity';
import { useGetMetabenchObjByIdQuery } from '@/redux/actions';
import { BOM } from '@/types/dataset/bom';
import { DatasetFormType } from '@/types/dataset/ontology';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const BomDetail: React.FC<Props> = ({ params }) => {
  const { bomId } = params;
  const router = useRouter();

  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();

  const bomObjectByIdQuery = useGetMetabenchObjByIdQuery(
    { id: bomId, pathName: ApiPathNames.Metabench.template_matching_rules },
    { skip: !bomId }
  );

  const handleBack = () => router.replace(`/dashboard/dataset/bom`);

  const handleBoMAction = (mode: Mode) => {
    setModalState({ mode, data: bomObjectByIdQuery.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <DatasetHeaderLayout
        headingProps={{
          title: bomObjectByIdQuery.data?.[0]?.name,
          onBack: handleBack,
          entityName: DatasetFormType.BoM,
          breadcrumb: [
            { title: BOM.List, href: `/dashboard/dataset/bom` },
            { title: bomObjectByIdQuery.data?.[0]?.name }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleBoMAction(Mode.Edit)),
            common.onDelete(() => handleBoMAction(Mode.Delete))
          ]
        }}
        error={bomObjectByIdQuery.error}
        onReload={bomObjectByIdQuery.refetch}
        modalState={modalState ? { ...modalState, entity: DatasetFormType.BoM } : undefined}
        onCloseModal={handleCloseModal}
      >
        <DetailRenderer
          items={getBoMMetadata({})}
          numCols={3}
          objectDetail={bomObjectByIdQuery?.data?.[0]}
          selectionMap={{}}
        />
        {!isEmpty(bomObjectByIdQuery?.data?.[0]?.matchingRules) && (
          <Table
            table={{
              columnDefs: mapTableColumns({
                fields: getBoMMatchingRuleMetadata({})
              }),
              rowData: map(bomObjectByIdQuery?.data?.[0].matchingRules, (value, key) => ({
                condition: value,
                field: key
              }))
            }}
          />
        )}
      </DatasetHeaderLayout>
      {bomObjectByIdQuery.isLoading && <Loading />}
    </>
  );
};

export default BomDetail;
