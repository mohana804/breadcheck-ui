import { Tag } from 'antd';
import { includes } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';
import { convertDateToReadableFormatWithTime } from '@/utils/dateUtils';

export const getAuditLogMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'fieldname',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Field Name',
      minWidth: 150,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'olddata',
      cellRenderer: (params: any) => {
        // console.log('params', params);
        return includes(['contractstartdate', 'contractenddate', 'lastmodifieddate'], params.data?.fieldname) ? (
          <Tag color="blue">
            {params?.value && params?.value !== 0 ? convertDateToReadableFormatWithTime(params.value) : '--'}
          </Tag>
        ) : (
          params.value
        );
      },
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Old Data',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'newdata',
      cellRenderer: (params: any) => {
        // console.log('params', params);
        return includes(['contractstartdate', 'contractenddate', 'lastmodifieddate'], params.data?.fieldname) ? (
          <Tag color="blue">
            {params?.value && params?.value !== 0 ? convertDateToReadableFormatWithTime(params.value) : '--'}
          </Tag>
        ) : (
          params.value
        );
      },
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: 'New Data',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'operation',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Change Type',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdby',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'User',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createddate',
      type: FieldDataTypes.time,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Date',
      minWidth: 150,
      span: 12
    }
  ];
  return cols;
};
