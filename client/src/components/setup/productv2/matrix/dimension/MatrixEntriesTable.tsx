import React from 'react';

import { AgGridReact } from 'ag-grid-react';
import { filter, find, includes, map } from 'lodash';

import { Table } from '@/components/common2';
import { ApiPathNames } from '@/constants/entity';
import {
  useGetAllAttributeValuesQuery,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { IMetadataV2 } from '@/types/metadata';
import { IPriceDimension, IPriceListItem } from '@/types/setup';

import { mapEntriesForPayload, mapMatrixEntryMetadata } from './helper';

export type MatrixEntriesTableRef = {
  getRowData: () => any[];
};
export type MatrixEntriesTableProps = {
  priceListItem: IPriceListItem;
  dimensions: IPriceDimension[];
  vrEligibleFieldType: string;
  vrEligibleFieldValue: string;
};

const MatrixEntriesTable = React.forwardRef<MatrixEntriesTableRef, MatrixEntriesTableProps>(
  ({ priceListItem, dimensions, vrEligibleFieldType, vrEligibleFieldValue }, ref) => {
    // STATES
    const tableRef = React.useRef<AgGridReact<any>>(null);
    const entriesData = React.useRef<any[]>([]);

    const [matrixEntriesFields, setMatrixEntriesFields] = React.useState<IMetadataV2[]>([]);

    // QUERIES
    const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
    const attrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });
    const selectOptionsQuery = useGetSelectOptionsQuery({});
    const attributeValuesQuery = useGetAllAttributeValuesQuery({});
    const groupsByProductTemplateIdQuery = useGetSetupObjectQuery({
      pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${priceListItem.productId}`
    });
    // EFFECTS
    React.useEffect(() => {
      if (attributeValuesQuery.data) {
        const usageType = find(allUoMsQuery, (e) => e.id === priceListItem.priceUOMId)?.usageType;
        const priceUoMOptions = filter(allUoMsQuery.data, (e) => e.usageType === usageType);
        const _fields = mapMatrixEntryMetadata({
          dimensions,
          selectionOptions: selectOptionsQuery.data ?? {},
          attributeValues: attributeValuesQuery.data,
          priceUoMOptions,
          attrGrps: map(groupsByProductTemplateIdQuery.data?.attributeGroups, (ag) => ({
            ...ag,
            ...find(attrGrpsQuery.data, (e) => e.id == ag.groupTemplateId)
          })),
          model: priceListItem.model,
          vrEligibleFieldValue
        });
        setMatrixEntriesFields(_fields);
      }
    }, [
      dimensions,
      allUoMsQuery,
      priceListItem,
      attrGrpsQuery,
      selectOptionsQuery,
      attributeValuesQuery,
      vrEligibleFieldValue,
      groupsByProductTemplateIdQuery
    ]);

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
      const rowData: any[] = [];
      entriesData.current.forEach((data) => {
        const mapped = mapEntriesForPayload({
          entry: data,
          dimensions,
          vrEligibleFieldType,
          allAttrGrps: map(groupsByProductTemplateIdQuery.data?.attributeGroups, (ag) => ({
            ...ag,
            ...find(attrGrpsQuery.data, (e) => e.id == ag.groupTemplateId)
          })),
          allAttrValues: attributeValuesQuery.data
        });
        rowData.push({
          ...data,
          id: includes(data.id, 'Entry') ? undefined : data.id,
          isActive: true,
          agMatrixEntries: mapped.agMatrixEntries,
          entries: mapped.entries,
          priceListItemId: priceListItem.id,
          priceUOM: mapped.priceUOM
        });
      });
      return rowData;
    };

    // REF
    React.useImperativeHandle(ref, () => ({
      getRowData
    }));

    return (
      <Table
        ref={tableRef}
        rowData={[{ id: 'Entry 1' }]}
        metadata={{ metadata: matrixEntriesFields, rowActions: (common) => [common.delete(onDelete)] }}
        customBar={{
          right: (common) => [common.add({ children: 'Add Entry', onClick: onAddEntry })]
        }}
        onCellValueChanged={(e) => {
          const rows: any[] = [];
          e.api.forEachNode((node) => rows.push(node.data));
          // setEntries(rows);
          entriesData.current = rows;
        }}
      />
    );
  }
);

MatrixEntriesTable.displayName = 'MatrixEntriesTable';

export default MatrixEntriesTable;
