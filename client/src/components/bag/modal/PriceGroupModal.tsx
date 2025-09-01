import React, { useEffect, useRef, useState } from 'react';

import { GridApi, IDetailCellRendererParams } from 'ag-grid-community';
import { Select } from 'antd';
import { each, flatMapDeep, isEmpty, map, uniqBy } from 'lodash';

import { getLineItemMetadata } from '@/components/common/metadata/pricing';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import { useGetPriceGroupByParentConfigurationIdQuery, usePostPricingEngineApiMutation } from '@/redux/actions';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';

type Props = {
  mode: 'view' | 'manage';
  selectedLineItems: ILineItem[];
  onClose: () => void;
};

const PriceGroupModal: React.FC<Props> = ({ mode, selectedLineItems, onClose }) => {
  const gridApiRef = useRef<GridApi | null>(null);
  const { bagData } = useCatalog();

  const [rowData, setRowData] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<IMetadata[]>([]);

  const priceGroupQuery = useGetPriceGroupByParentConfigurationIdQuery(bagData?.configuration.id, { skip: !bagData });
  const [postPricingEngineApi, { isLoading }] = usePostPricingEngineApiMutation();

  useEffect(() => {
    if (mode === 'manage') {
      console.log('manage');
      setMetadata([
        {
          name: 'productName',
          type: FieldDataTypes.input,
          isViewable: true,
          isEditable: false
        },
        {
          name: 'priceGroups',
          type: FieldDataTypes.picklistTag,
          isViewable: true,
          isEditable: false,
          cellRenderer: (p: IDetailCellRendererParams) => {
            return (
              <Select
                defaultValue={p.data.priceGroup}
                onChange={(values) => p.node.setData({ ...p.data, priceGroup: values })}
                className="w-full"
                allowClear
                mode="tags"
                placeholder="Please Enter"
                size="large"
                showSearch
                virtual={false}
                filterOption={(input, option) => (option?.label as string)?.toLowerCase().includes(input.toLowerCase())}
              />
            );
          }
        }
      ]);
    } else {
      setMetadata(getLineItemMetadata({}).filter((item) => !['productName'].includes(item.name as string)));
    }
  }, [mode]);

  useEffect(() => {
    if (priceGroupQuery.data) {
      let _rowData: any[] = [];
      if (mode == 'view') {
        const selectedLineItemIds = selectedLineItems.map((item) => item.id);
        each(priceGroupQuery.data, (items: ILineItem[], pgName) => {
          _rowData.push({ id: pgName, productName: pgName, tree: [pgName] });

          each(uniqBy(items, 'productId'), (item) => {
            if (selectedLineItemIds.includes(item.id) || isEmpty(selectedLineItems)) {
              _rowData.push({ ...item, tree: [pgName, item.id] });
            }
          });
        });
      } else {
        console.log({ bagData });
        _rowData = bagData?.bagItems || [];
      }

      // console.log({ _rowData });
      setRowData(_rowData);
    }
  }, [priceGroupQuery, selectedLineItems, mode, bagData]);

  const handleSave = async () => {
    if (gridApiRef.current) {
      const _rowData: ILineItem[] = [];
      gridApiRef.current.forEachNode((node) => _rowData.push({ ...node.data }));

      const flatTlItems = flatMapDeep(bagData?.tlLineItems, (locations) => map(locations, (items) => items));
      const allLineItems = isEmpty(flatTlItems) ? bagData?.lineItems || [] : flatTlItems;
      const payload = _rowData.flatMap((row) => {
        return allLineItems
          .filter((item) => item.productId === row.productId)
          .map((item) => ({ lineItemId: item.id, priceGroups: row.priceGroup }));
      });

      const response = await postPricingEngineApi({ pathName: 'price-group', payload });
      const isSuccess = dispatchResponseMessage({ response, entity: 'Line Items Price Groups' });
      if (isSuccess) {
        priceGroupQuery.refetch();
        onClose();
      }
    }
  };

  return (
    <Modal
      open
      width="85%"
      okText="Save"
      title="Price Group"
      onOk={handleSave}
      onCancel={onClose}
      footer={mode === 'manage' ? undefined : null}
    >
      <div className="h-[500px]">
        <Table
          loading={isLoading}
          table={{
            rowData: rowData,
            columnDefs: mapTableColumns({ fields: metadata }),
            treeData: mode === 'view',
            getDataPath: (data: any) => data.tree,
            autoGroupColumnDef: { field: 'productName' },
            onGridReady: (e) => (gridApiRef.current = e.api),
            defaultColDef: {
              cellStyle: (params) => {
                const { level } = params.node;
                const indent = 24;
                const groupCol = params.column.getColId() === 'ag-Grid-AutoColumn';
                if (groupCol) {
                  return {
                    paddingLeft: level * indent + 'px'
                  };
                }
              }
            }
          }}
        />
      </div>
    </Modal>
  );
};

export default PriceGroupModal;
