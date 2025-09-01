import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getRecentContractsMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: false,
      isViewable: true,
      label: nameLabelMap?.get('contractName'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: false,
      isViewable: true,
      label: nameLabelMap?.get('contractNumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: false,
      isViewable: true,
      label: nameLabelMap?.get('type'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activatedDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isRelatedEntity: false,
      isViewable: true,
      label: nameLabelMap?.get('activedDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endCustomerName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: 'Customer Name',
      minWidth: 100,
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'endCustomerId',
      relatedEntityType: CrmType.accounts,
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};
