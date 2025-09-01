import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getAttributeMetadata = ({
  attributeId,
  attributeTypeFormVal,
  entityDef,
  onAttrTypeChange,
  priceUoMOptions,
  selectionMap,
  // priceUoMOptions,
  tagOptions,
  kvTagOptions,
  valuesOptions
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const typeOptions = selectionMap?.[SelectionNames.Setup.Attribute.type];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'attributeType',
      type: FieldDataTypes.picklist,
      hide: true,
      isDisabled: !!attributeId,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('attributeType'),
      onChange: onAttrTypeChange,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'attributeValueType',
      type: FieldDataTypes.picklist,
      hide: true,
      isDisabled: attributeTypeFormVal !== FieldDataTypes.checkbox && attributeTypeFormVal !== FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('attributeValueType'),
      options: [
        { displayName: 'String', selectValue: 'string' },
        { displayName: 'Number', selectValue: 'number' }
      ],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules:
        attributeTypeFormVal === FieldDataTypes.checkbox || attributeTypeFormVal === FieldDataTypes.picklist
          ? [{ required: true }]
          : [],
      span: 12
    },
    // {
    //   cellClass: 'cell',
    //   name: 'priceUOM',
    //   type: FieldDataTypes.picklistTag,
    //   hide: false,
    //   isEditable: true,
    //   rules: [{ required: true }],
    //   isViewable: true,
    //   label: nameLabelMap?.get('priceUOM'),
    //   options: priceUoMOptions,
    //   optionsKeyField: 'id',
    //   optionsNameField: 'name',
    //   span: 12
    // },
    {
      cellClass: 'cell',
      name: 'priceUom',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('priceUom'),
      options: priceUoMOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('ownerName'),
      relatedEntityId: 'ownerId',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      mode: 'tags',
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Key and Value',
      options: valuesOptions,
      keyOptions: kvTagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};

export const getAttrValueMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const columns: IMetadata[] = [];
  columns.push({
    cellClass: 'name-cell',
    name: 'name',
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('name'),
    type: FieldDataTypes.input,
    span: 12
  });
  columns.push({
    name: 'isActive',
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('isActive'),
    type: FieldDataTypes.checkbox,
    span: 12
  });
  columns.push({
    name: 'description',
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('description'),
    type: FieldDataTypes.input,
    span: 12
  });
  columns.push({
    name: 'isDefault',
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('isDefault'),
    type: FieldDataTypes.checkbox,
    span: 12
  });
  return columns;
};
