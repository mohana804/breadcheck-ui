import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getContractOpportunitiesMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'opportunityName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: false,
      isViewable: true,
      label: nameLabelMap?.get('opportunityName'),
      minWidth: 100,
      pathToObject: RouteNames.Crm.opportunity,
      relatedEntityId: 'opportunityId',
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityId',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: false,
      isViewable: true,
      label: nameLabelMap?.get('opportunityId'),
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
