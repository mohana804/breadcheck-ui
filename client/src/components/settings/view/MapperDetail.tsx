import React from 'react';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { useGetMetabenchApiQuery } from '@/redux/actions';

const MapperDetail: React.FC<any> = ({ id, open, onCancel }) => {
  const getMapperDetailQuery = useGetMetabenchApiQuery({ pathName: `${ApiPathNames.Metabench.mappers}/byId?id=${id}` });

  return (
    <Modal open={open} onCancel={onCancel} title={getMapperDetailQuery?.data?.objectName} width={600}>
      <Table
        loading={getMapperDetailQuery.isFetching}
        table={{
          rowData: getMapperDetailQuery?.data?.sourceTargetMappers,
          columnDefs: mapTableColumns({
            fields: [
              {
                name: 'source',
                type: FieldDataTypes.text,
                isEditable: true,
                isViewable: true,
                rules: [{ required: true }],
                span: 24,
                minWidth: 200
              },
              {
                name: 'target',
                type: FieldDataTypes.text,
                isEditable: true,
                isViewable: true,
                rules: [{ required: true }],
                span: 24
              }
            ]
          })
        }}
        tableActionsProps={{
          hiddenDropdown: true,
          objectName: 'mappers'
          //onReload: getMapperDetailQuery.refetch
        }}
      />
    </Modal>
  );
};

export default MapperDetail;
