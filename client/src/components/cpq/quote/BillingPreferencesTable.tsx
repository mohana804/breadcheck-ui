import React from 'react';

import { getBillingPreferencesMetadata } from '@/components/common/metadata/billing/billing';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';

type Props = {
  query: any;
  handleView: any;
  handleEdit: any;
  handleDelete?: any;
};

const BillingPreferencesTable: React.FC<Props> = ({ ...props }) => {
  const { query, handleEdit, handleView, handleDelete } = props;

  return (
    <Table
      loading={query?.isLoading}
      table={{
        columnDefs: mapTableColumns({
          fields: getBillingPreferencesMetadata({}),
          onView: handleView,
          onEdit: handleEdit,
          onDelete: handleDelete
        }),
        rowData: query?.data
      }}
    />
  );
};

export default BillingPreferencesTable;
