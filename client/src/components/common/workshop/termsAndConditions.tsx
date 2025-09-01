import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getTermsAndConditionsMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'paymentTerms',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('paymentTerms'),
      options: [],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'terminationClause',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('terminationClause'),
      options: [],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'renewalTerms',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('renewalTerms'),
      options: [],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'confidentiality',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('confidentiality'),
      span: 12
    },
    {
      name: 'ipRights',
      type: FieldDataTypes.input,
      label: 'IP Rights',
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'disputeResolution',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('disputeResolution'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'governingLaw',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('governingLaw'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractClauses',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('contractClauses'),
      span: 12
    }
  ];
  return [...cols];
};
