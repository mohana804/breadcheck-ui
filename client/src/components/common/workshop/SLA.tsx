import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getSLAMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'SLAName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('SLAName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'serviceScope',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('serviceScope'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'uptime',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('uptime')
    },
    {
      cellClass: 'cell',
      name: 'uptime',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('uptime'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'responseType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('responseType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'reports',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('reports'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'penaltyForDowntime',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('penaltyForDowntime'),
      span: 12
    }
  ];
  return [...cols];
};
