import { DownloadOutlined } from '@ant-design/icons';
import { Button, Tag } from 'antd';
import { startCase } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { convertDateToReadableFormat } from '@/utils/dateUtils';

export const getDocuSignLogsMetadata = ({
  entityDef,
  selectionMap,
  handleDownload
}: {
  entityDef?: any;
  selectionMap?: any;
  handleDownload?: any;
}) => {
  const statusOptions = selectionMap?.[SelectionNames.Clm.Clause.status];
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      cellRenderer: (params: any) => {
        return (
          <div>
            {params?.data?.status !== 'Signed' ? (
              <Tag color="gold" className="text-xs">
                {startCase(params?.data?.status)}
              </Tag>
            ) : (
              <Button
                icon={<DownloadOutlined style={{ fontSize: '15px' }} />}
                onClick={() => handleDownload?.(params?.data)}
              >
                {params?.data?.status}
              </Button>
            )}
          </div>
        );
      },
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12,
      minWidth: 90
    },
    {
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Send By',
      span: 12,
      minWidth: 150
    },
    {
      cellClass: 'cell',
      name: 'signedBy',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('signedBy'),
      span: 12,
      minWidth: 150
    },
    {
      cellClass: 'cell',
      name: 'recipientId',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('recipientId'),
      span: 12,
      minWidth: 100
    },
    {
      cellClass: 'cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Send Date',
      span: 12,
      minWidth: 100
    },
    {
      cellRenderer: (params: any) => {
        return params?.data?.status === 'Signed' ? (
          <Tag color="blue" className="text-xs">
            {convertDateToReadableFormat(params?.data?.lastModifiedDate)}
          </Tag>
        ) : (
          '-'
        );
      },
      cellClass: 'cell',
      name: 'lastModifiedDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Signed Date',
      span: 12,
      minWidth: 120
    },
    {
      cellClass: 'cell',
      name: 'routingOrder',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('routingOrder'),
      span: 12,
      minWidth: 120
    }
  ];
  return [...cols, ...commonColumns];
};
