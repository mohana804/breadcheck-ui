import { FieldDataTypes, LabelNames, themeTypes } from '@/constants/app';
import { commonColumns } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getPreferenceMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'quoteSerialNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: `${LabelNames.offer_quote} Number`,
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'themeType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Theme Type',
      options: themeTypes,
      optionsKeyField: 'key',
      optionsNameField: 'value',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'displayQuoteStatusBar',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: `Display ${LabelNames.offer_quote} Status Bar`,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'enableInstalledBaseCallback',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Enable Installed Base Callback',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};
