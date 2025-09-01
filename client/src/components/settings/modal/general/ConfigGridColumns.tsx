import React, { useEffect, useState } from 'react';

import { map, startCase } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { getColumn } from '@/components/common/table/tableHelper';
import { useGetPricingFieldsByObjectQuery } from '@/redux/actions';

type Props = { entity: string; selectedColumns: any[]; setSelectedColumns: any };

const defaultBagColumns = [
  'quantity',
  'sellingTerm',
  'basePrice',
  'floorPrice',
  'adjustmentType',
  'adjustmentValue',
  'priceUOM',
  'netPrice'
];

const defaultCatalogColumns = ['quantity', 'listPrice'];

const ConfigGridColumns: React.FC<Props> = ({ entity, selectedColumns, setSelectedColumns }) => {
  const [columns, setColumns] = useState<{ label: string; name: string }[]>([]);

  const lineItemFieldsQuery = useGetPricingFieldsByObjectQuery('LineItem');

  useEffect(() => {
    if (lineItemFieldsQuery.data) {
      const fieldData = lineItemFieldsQuery.data;
      const _columns = map(fieldData, (field) => ({ label: field, name: startCase(field) }));
      setColumns(_columns);
    }
  }, [entity, lineItemFieldsQuery]);

  useEffect(() => {
    setSelectedColumns(
      map(entity == 'bag' ? defaultBagColumns : defaultCatalogColumns, (field) => ({
        label: field,
        name: startCase(field),
        editable: true,
        required: false
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entity]);

  return (
    <div className="h-full">
      <CommonDragDropGrids
        entityName="product"
        dragDropData={columns}
        selectedRows={selectedColumns}
        setSelectedRows={setSelectedColumns}
        uniqueFieldName="label"
        sourceGridColumns={[getColumn('name', 'Available Columns', 150)]}
        dropGridColumns={[getColumn('name', 'Displayed Columns', 150)]}
      />
    </div>
  );
};

export default ConfigGridColumns;
