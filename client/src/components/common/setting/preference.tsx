import { FieldDataTypes, LabelNames } from '@/constants/app';
import { commonColumns } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getConfigureStatusMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'displayQuoteStatusBar',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: `Display ${LabelNames.offer_quote} Status Bar`,
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getConfigureContractStatusMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'displayQuoteStatusBar',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Display Contract Status Bar',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};
