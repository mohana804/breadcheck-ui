import { ReactNode } from 'react';

import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

// eslint-disable-next-line no-unused-vars
export const getQuoteDocumentMetadata = (handleDownload: (_rowData: any) => void): IMetadata[] => {
  const cols: IMetadata[] = [
    {
      autoHeight: true,
      cellClass: 'name-cell',
      cellRenderer: (params: any): ReactNode => {
        return (
          <div>
            <Button
              icon={<DownloadOutlined style={{ fontSize: '15px' }} />}
              onClick={() => handleDownload(params?.data)}
            >
              {params?.data?.name}
            </Button>
          </div>
        );
      },
      name: 'templateName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Document',
      pinned: 'left',
      span: 12
    },
    {
      name: 'fileType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'File Type',
      span: 12,
      minWidth: 10,
      tagColor: 'purple'
    },
    {
      name: 'documentType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Document Type',
      span: 12
    },
    {
      name: 'version',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Version',
      span: 12,
      minWidth: 30,
      tagColor: 'purple'
    },
    {
      name: 'status',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Status',
      span: 12,
      tagColor: 'purple'
    },
    {
      name: 'createdBy',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Created By',
      span: 12
    },
    {
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Created On',
      span: 12
    }
  ];

  // console.log(
  //   'getQuoteDocumentMetadata Columns:',
  //   cols.map((col) => ({
  //     name: col.name,
  //     label: col.label,
  //     hasCellRenderer: !!col.cellRenderer
  //   }))
  // ); // Debug column definitions
  return cols;
};
