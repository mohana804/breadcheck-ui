import React from 'react';

import { AgGridReact } from 'ag-grid-react';
import { filter, find } from 'lodash';

import { ApiPathNames } from '@/constants/entity';
import { useGetAllAttributeValuesQuery, useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { IMetadataV2 } from '@/types/metadata';
import { IAttribute, IPriceListItem } from '@/types/setup';
import { IUnitOfMeasure } from '@/types/setup/uom';

import { mapCreateAgentMatrixEntryMetadata } from './helper';
import { Table } from '../common2';
import { Text } from '../custom/Typography';

const initialRowData = [{ id: 'Entry 1' }];

export type PricingModelMatrixEntryTableRef = {
  getRowData: () => any[];
};
export type PricingModelMatrixEntryTableProps = {
  model: string;
  attributes: IAttribute[];
  dimensionType: string;
  priceListItem: IPriceListItem;
};

const PricingModelMatrixEntryTable = React.forwardRef<
  PricingModelMatrixEntryTableRef,
  PricingModelMatrixEntryTableProps
>(({ model, attributes, dimensionType, priceListItem }, ref) => {
  const tableRef = React.useRef<AgGridReact<any>>(null);
  const entriesData = React.useRef<any[]>([]);

  // STATES
  const [matrixEntriesFields, setMatrixEntriesFields] = React.useState<IMetadataV2[]>([]);

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const attributeValuesQuery = useGetAllAttributeValuesQuery({});

  // EFFECTS
  React.useEffect(() => {
    const sourceUOM: IUnitOfMeasure = find(uomsQuery.data, { id: priceListItem.priceUOMId });
    const metadata = mapCreateAgentMatrixEntryMetadata({
      model,
      attributes,
      dimensionType,
      attributeValues: attributeValuesQuery.data ?? [],
      priceUoMOptions: filter(uomsQuery.data, { usageType: sourceUOM?.usageType }),
      selectionOptions: selectOptionsQuery.data ?? {},
      onDelete
    });
    setMatrixEntriesFields(metadata);
  }, [attributeValuesQuery, attributes, dimensionType, model, selectOptionsQuery, uomsQuery, priceListItem]);

  // METHODS
  const onAddEntry = () => {
    const maxFieldName: string | undefined = matrixEntriesFields.find((f) => f.name.includes('Max'))?.name as
      | string
      | undefined;
    const minFieldName: string | undefined = matrixEntriesFields.find((f) => f.name.includes('Min'))?.name as
      | string
      | undefined;

    if (tableRef.current) {
      const entryName = 'Entry ' + (tableRef.current.api.getDisplayedRowCount() + 1);
      const lastEntry = tableRef.current.api.getDisplayedRowAtIndex(tableRef.current.api.getLastDisplayedRow());
      if (maxFieldName && minFieldName && lastEntry) {
        tableRef.current.api.applyTransaction({
          add: [
            { id: entryName, [minFieldName]: Number(lastEntry.data?.[maxFieldName]) + 1 || 0, appliedOn: 'basePrice' }
          ]
        });
      } else {
        tableRef.current.api.applyTransaction({
          add: [{ id: entryName, appliedOn: 'basePrice' }]
        });
      }
    }
  };

  const onDelete = (data: any) => {
    if (!tableRef.current) return;
    const rows: any[] = [];
    tableRef.current.api.forEachNode((node) => {
      rows.push(node.data);
    });
    tableRef.current.api.applyTransaction({ remove: [rows.find((e) => e.id === data.id)] });
  };

  const getRowData = () => {
    return entriesData.current;
  };

  // REF
  React.useImperativeHandle(ref, () => ({
    getRowData
  }));

  return (
    <Table
      ref={tableRef}
      rowData={initialRowData}
      customBar={{
        left: () => [<Text key={Math.random().toString()}>Matrix Entries</Text>],
        right: (common) => [common.add({ children: 'Add Entry', onClick: onAddEntry })]
      }}
      metadata={{ metadata: matrixEntriesFields }}
      onCellValueChanged={(e) => {
        const rows: any[] = [];
        e.api.forEachNode((node) => rows.push(node.data));
        entriesData.current = rows;
      }}
    />
  );
});

PricingModelMatrixEntryTable.displayName = 'PricingModelMatrixEntryTable';

export default PricingModelMatrixEntryTable;
