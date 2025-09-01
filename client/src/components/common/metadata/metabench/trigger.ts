import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getTriggerMetadata = ({ entityDef, objectOptions, selectionMap, triggerOptions }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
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
      name: 'object',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('object'),
      options: objectOptions,
      optionsKeyField: 'label',
      optionsNameField: 'label',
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
      type: FieldDataTypes.picklist,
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
      canFilter: true,
      cellClass: 'cell',
      name: 'dependentTriggerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('dependentTriggerName'),
      options: triggerOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'dependentTriggerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('dependentTriggerName'),
      minWidth: 150,
      span: 12
    },
    {
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 6
    },
    {
      name: 'isCustom',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isCustom'),
      span: 6
    },
    {
      name: 'customLogic',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('customLogic'),
      span: 24
    }
  ];
  return cols;
};
