import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getWebhookMetadata = ({ entityDef, selectionMap }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const methodTypeOptions = selectionMap?.[SelectionNames.Trigger.webhook_method_type];
  const eventOptions = selectionMap?.[SelectionNames.Trigger.event];
  const strategyOptions = selectionMap?.[SelectionNames.Trigger.strategy];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      name: 'event',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('event'),
      options: eventOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      name: 'strategy',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('strategy'),
      options: strategyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      // rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'methodType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('methodType'),
      options: methodTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      name: 'callbackURL',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      label: nameLabelMap?.get('callbackURL'),
      placeholder: 'https://',
      span: 12
    },
    {
      name: 'requestObject',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      label: nameLabelMap?.get('requestObject'),
      span: 24
    },
    {
      name: 'responseObject',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      label: nameLabelMap?.get('responseObject'),
      span: 24
    }
  ];
  return cols;
};
