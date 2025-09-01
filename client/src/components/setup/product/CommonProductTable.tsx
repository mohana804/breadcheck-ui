/* eslint-disable no-unused-vars */
import React, { useEffect, useRef, useState } from 'react';

import { AgGridReactProps } from 'ag-grid-react';
import { Flex, PaginationProps } from 'antd';
import { filter, find, isArray } from 'lodash';
import { useRouter } from 'next/navigation';

import { getProductMetadata } from '@/components/common/metadata/setup';
import { TableActionsProps } from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import usePermissions from '@/hooks/usePermissions';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { IFieldDefinition } from '@/types/metabench/metabench';
import { PermissionType } from '@/types/permissions';
import { IProduct } from '@/types/setup';
import { ActionHandlersType } from '@/types/table';

import ProductFilterSidebar from './ProductFilterSidebar';

type Props = {
  metadata?: IMetadata[];
  loading?: boolean;
  objectSettings?: IFieldDefinition[];
  colNames?: string[];
  products: IProduct[] | any;
  rowIdField?: string;
  hideFilter?: boolean;
  rowActions?: Partial<Record<'onView' | 'onEdit' | 'onDelete' | 'onClone', (data: IProduct) => any>> & {
    customs?: ActionHandlersType['customActions'];
  };
  hideActions?: (params: any) => any;
  filterSections?: string[];
  paginationProps?: PaginationProps;
  treeDataFieldName?: string;
  tableActionsProps?: TableActionsProps;
  hideDefaultRowActions?: boolean;
  hideDefaultTableActions?: boolean;
  additionalFilterSections?: string[];
};

const CommonProductTable: React.FC<Props & AgGridReactProps> = ({
  loading,
  metadata: metadataProp,
  colNames,
  products,
  rowActions,
  hideFilter,
  rowIdField,
  hideActions,
  objectSettings,
  filterSections,
  paginationProps,
  treeDataFieldName,
  tableActionsProps,
  hideDefaultRowActions,
  hideDefaultTableActions,
  additionalFilterSections,
  ...tableProps
}) => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Setup.product);

  const [rowData, setRowData] = useState<IProduct[]>([]);
  const [metadata, setMetadata] = useState<IMetadata[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedRows, setSelectedRows] = useState<IProduct[]>([]);
  const recordsRef = useRef<IProduct[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.product,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  useEffect(() => {
    const dataToSet = (isArray(products) ? products : products?.content) || [];
    setRowData([...dataToSet]);
    recordsRef.current = [...dataToSet];
  }, [products]);

  useEffect(() => {
    if (metadataProp) setMetadata(metadataProp);
    else {
      let prodFields = getProductMetadata({ entityDef: entityDefQuery.data });
      if (colNames) {
        prodFields = filter(prodFields, (f) => colNames.includes(f.name as string));
      }
      setMetadata(prodFields);
    }
  }, [entityDefQuery, colNames, metadataProp]);

  const handleRowAction = (id: string, action: 'onView' | 'onEdit' | 'onDelete' | 'onClone') => {
    const found = find(products, (item) => item?.id === id);
    if (found && rowActions) rowActions[action]?.(found);
  };

  const handleSearchText = (val: string) => {
    const filtered: IProduct[] = [];
    const parentIds: string[] = [];
    products.forEach((item: any) => {
      if (item?.name?.toLowerCase().includes(val.toLowerCase())) {
        if (item.tree?.length > 1 && !parentIds.includes(item.tree[0])) {
          parentIds.push(item.tree[0]);
          const parentRow = find(products, (p) => p.id == item.tree[0]);
          if (parentRow) filtered.push(parentRow);
        }
        filtered.push(item);
      }
    });
    // console.log({ parentIds, filtered });
    recordsRef.current = filtered;
    setRowData(filtered);
  };

  return (
    <Flex gap={8} className="h-full">
      {!hideFilter && (
        <ProductFilterSidebar
          show={showFilter}
          onHide={hideDefaultTableActions ? undefined : () => setShowFilter(false)}
          allProducts={recordsRef.current}
          sectionsFields={filterSections}
          setFilteredProducts={setRowData}
          additionalFilterSections={additionalFilterSections}
        />
      )}

      <div className="h-full flex-1">
        <Table
          loading={loading}
          table={{
            tableKey: JSON.stringify(rowData),
            rowData: rowData,
            columnDefs: mapTableColumns({
              fields: metadata,
              objectSettings,
              customActions: rowActions?.customs,
              selectionMap: selectOptionsQuery.data,
              hideActions,
              onView: rowActions?.onView
                ? (id: string) => handleRowAction(id, 'onView')
                : !hideDefaultRowActions
                  ? (id: string) => router.push(`/dashboard/setup/product/${id}`)
                  : undefined,
              onClone: rowActions?.onClone ? (id: string) => handleRowAction(id, 'onClone') : undefined,
              ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) &&
                rowActions?.onEdit && {
                  onEdit: (id: string) => handleRowAction(id, 'onEdit')
                }),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) &&
                rowActions?.onDelete && {
                  onDelete: (id: string) => handleRowAction(id, 'onDelete')
                })
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onSelectionChanged: (e) => {
              const selected = e.api.getSelectedRows();
              setSelectedRows(selected);
              tableProps.onSelectionChanged?.(e);
            },
            getRowId: (p) => p.data[rowIdField || 'id'],
            treeData: !!treeDataFieldName,
            getDataPath: treeDataFieldName ? (data: any) => data[treeDataFieldName] : undefined,
            ...tableProps
          }}
          tableActionsProps={{
            objectName: tableActionsProps?.objectName,
            onSearchValueChange: tableActionsProps?.onSearchValueChange || handleSearchText,
            ...(!hideDefaultTableActions
              ? {
                  numBulkItems: selectedRows.length,
                  onClickFilter: () => setShowFilter((prev) => !prev),
                  ...tableActionsProps
                }
              : { ...tableActionsProps })
          }}
          pagination={paginationProps ? { size: 'small', ...paginationProps } : undefined}
        />
      </div>
    </Flex>
  );
};

export default CommonProductTable;
