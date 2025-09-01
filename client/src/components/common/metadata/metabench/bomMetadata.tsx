import { Tag } from 'antd';
import { isEmpty } from 'lodash';

import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

import { mapTableColumns } from '../../table/tableHelper';

export const innerTableCols: IMetadata[] = [
  {
    cellClass: 'cell',
    name: 'time',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    // rules: [{ required: true }],
    isViewable: true,
    label: 'Time Period',
    span: 12
  },
  {
    cellClass: 'cell',
    name: 'location',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    // rules: [{ required: true }],
    isViewable: true,
    label: 'Location',
    span: 12
  },
  {
    cellClass: 'cell',
    name: 'quantity',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    // rules: [{ required: true }],
    isViewable: true,
    label: 'Quantity',
    span: 12
  }
];

export const getBoMMetadata = ({ isMultiDimension }: { isMultiDimension: boolean }) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'CFE Code',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'CFE Code',
      minWidth: 210,
      pinned: 'left',
      isMasterDetail: true,
      span: 12,
      autoHeight: true
    },
    {
      cellClass: 'cell',
      name: 'Action',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: 'Action',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'Quantity',
      type: FieldDataTypes.input,
      hide: isMultiDimension,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: 'Quantity',
      span: 12
    },
    {
      cellClass: 'cell',
      cellRenderer: (params: any) => {
        // console.log(' dimension params', params.data?.dimension);
        // const groupData = groupBy(params?.data?.dimension, 'time');
        // const groupKeys = keys(groupData);
        // console.log(' groupData', groupData);
        // console.log(' groupKeys', groupKeys);
        if (!isEmpty(params?.data?.dimension)) {
          return (
            <Table
              loading={false}
              table={{
                columnDefs: mapTableColumns({ fields: cols }),
                rowData: params?.data?.dimension
              }}
            />
          );
        } else {
          return '-';
        }
      },
      name: 'dimension',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Dimension',
      span: 24,
      autoHeight: true,
      minWidth: 320
    },
    {
      cellClass: 'cell',
      cellRenderer: (params: any) => {
        // console.log(' kvTags params', params.data);
        if (!isEmpty(params?.data?.kvTags)) {
          return params?.data?.kvTags?.map((item: any) => (
            <Tag key={item.label} color="blue" bordered={false}>
              {item.label}: {item.children}
            </Tag>
          ));
        } else {
          return '-';
        }
      },
      name: 'kvTags',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'KV Tags',
      span: 24,
      autoHeight: true,
      minWidth: 120,
      wrapText: true
    },
    {
      name: 'createdby',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Created By',
      span: 12
    },
    {
      name: 'createddate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Created Date',
      span: 12
    }
  ];
  return [...cols];
};
