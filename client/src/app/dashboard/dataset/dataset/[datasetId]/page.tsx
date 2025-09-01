'use client';
import React, { useEffect, useState } from 'react';

import { filter, includes, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import DatasetHeaderLayout from '@/components/dataset/DatasetHeaderLayout';
import { getDatasetMetadata, getDatasetFieldDefinitionMetadata } from '@/components/dataset/metadata/datasetMetaData';
import { ApiPathNames } from '@/constants/entity';
import { useGetMetabenchObjByIdQuery } from '@/redux/actions';
import { Dataset } from '@/types/dataset/dataset';
import { DatasetFormType } from '@/types/dataset/ontology';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const DatasetDetail: React.FC<Props> = ({ params }) => {
  const { datasetId } = params;
  const router = useRouter();

  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [currentDataset, setCurrentDataset] = useState<any>(null);

  const datasetDetailQuery = useGetMetabenchObjByIdQuery(
    { id: datasetId, pathName: ApiPathNames.Metabench.datasets },
    { skip: !datasetId }
  );

  useEffect(() => {
    if (datasetDetailQuery?.isSuccess) {
      setCurrentDataset(datasetDetailQuery?.data);
    }
  }, [datasetDetailQuery]);

  const handleBack = () => router.replace(`/dashboard/dataset/dataset`);

  const handleDatasetAction = (mode: Mode) => {
    setModalState({ mode, data: currentDataset });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <DatasetHeaderLayout
        headingProps={{
          title: datasetDetailQuery.data?.name,
          onBack: handleBack,
          entityName: DatasetFormType.Dataset,
          breadcrumb: [{ title: Dataset.List, href: `/dashboard/dataset/dataset` }, { title: currentDataset?.name }],
          iconButtons: (common) => [
            common.onEdit(() => handleDatasetAction(Mode.Edit)),
            common.onDelete(() => handleDatasetAction(Mode.Delete))
          ]
        }}
        error={datasetDetailQuery.error}
        onReload={datasetDetailQuery.refetch}
        modalState={modalState ? { ...modalState, entity: DatasetFormType.Dataset } : undefined}
        onCloseModal={handleCloseModal}
        fieldListData={getDatasetFieldDefinitionMetadata({})}
      >
        <DetailRenderer items={getDatasetMetadata({})} numCols={3} objectDetail={currentDataset} selectionMap={{}} />
        {!isEmpty(currentDataset?.ontologyFieldMapper) && (
          <Table
            table={{
              columnDefs: mapTableColumns({
                fields: datasetDetailQuery?.data?.stdObjectMappingRequired
                  ? getDatasetFieldDefinitionMetadata({})
                  : filter(
                      getDatasetFieldDefinitionMetadata({}),
                      (i) => !includes(['entityName', 'entityField'], i.name)
                    )
              }),
              rowData: currentDataset?.ontologyFieldMapper
            }}
          />
        )}
      </DatasetHeaderLayout>
      {datasetDetailQuery.isLoading && <Loading />}
    </>
  );
};

export default DatasetDetail;
