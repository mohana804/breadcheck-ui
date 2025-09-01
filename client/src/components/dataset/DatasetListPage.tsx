import React, { useEffect, useState } from 'react';

import { filter, find, startCase } from 'lodash';
import { useRouter } from 'next/navigation';

import { ApiPathNames } from '@/constants/entity';
import {
  useGetAllMetabenchObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { DatasetFormType } from '@/types/dataset/ontology';
import { Mode } from '@/types/modal';

import DatasetHeaderLayout from './DatasetHeaderLayout';
import { getBoMMetadata } from './metadata/bomMetaData';
import { getOntologyMetadata } from './metadata/ontologyMetaData';
import { mapTableColumns } from '../common/table/tableHelper';
import Table from '../custom/Table';

type Props = {
  renderType: DatasetFormType;
  routeName: string;
  entityName: string;
  getAllPathName: string;
  fieldListData: IMetadata[];
};
const DatasetListPage: React.FC<Props> = ({ routeName, renderType, entityName, getAllPathName, fieldListData }) => {
  const router = useRouter();

  const [rowData, setRowData] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: entityName,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allSmartObjectsQuery = useGetAllMetabenchObjectsQuery({ pathName: getAllPathName });

  useEffect(() => {
    if (allSmartObjectsQuery.isSuccess) {
      setRowData(allSmartObjectsQuery.data);
    }
  }, [allSmartObjectsQuery]);

  useEffect(() => {
    const metadataMap: Record<string, IMetadata[]> = {
      [DatasetFormType.Ontology]: getOntologyMetadata(),
      [DatasetFormType.BoM]: getBoMMetadata({}),
      [DatasetFormType.Dataset]: getOntologyMetadata()
    };
    setMetadata(metadataMap[renderType]);
  }, [renderType, entityDefQuery]);

  const handleRowAction = (mode: Mode, id: string) => {
    const findSO = find(allSmartObjectsQuery.data, (so) => so.id === id);
    setModalState({ mode, data: findSO });
  };

  const handleSearchText = (val: string) => {
    setRowData(() => filter(allSmartObjectsQuery.data, (i) => i?.name.toLowerCase().includes(val.toLowerCase())));
  };

  const handleCloseModal = () => setModalState(undefined);
  return (
    <DatasetHeaderLayout
      headingProps={{ title: startCase(renderType), entityName: entityName }}
      error={allSmartObjectsQuery.error}
      onReload={allSmartObjectsQuery.refetch}
      modalState={modalState ? { ...modalState, entity: renderType } : undefined}
      onCloseModal={handleCloseModal}
      fieldListData={fieldListData}
      onAddDatasetEntity={() => setModalState({ mode: Mode.Create })}
    >
      <div className="h-full">
        <Table
          loading={allSmartObjectsQuery.isFetching}
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: metadata,
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => router.push(`${routeName}/${id}`),
              onEdit: (id: string) => handleRowAction(Mode.Edit, id),
              onDelete: (id: string) => handleRowAction(Mode.Delete, id)
            })
          }}
          tableActionsProps={{
            hiddenDropdown: true,
            objectName: 'ontology',
            onReload: allSmartObjectsQuery.refetch,
            onSearchValueChange: handleSearchText
          }}
        />
      </div>
    </DatasetHeaderLayout>
  );
};

export default DatasetListPage;
