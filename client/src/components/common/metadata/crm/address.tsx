import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';

export const getAddressMetadata = ({ contactOptions, entityDef, parentType, selectionMap, tagOptions }: any) => {
  const typeOptions = selectionMap?.[SelectionNames.Crm.Account.address_type];

  const nameLabelMap = getFieldNameToLabelMap(entityDef);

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
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 24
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
      name: 'contactId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.contacts,
      isViewable: false,
      label: nameLabelMap?.get('contactName'),
      options: contactOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contactName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('contactName'),
      pathToObject: RouteNames.Crm.contact,
      relatedEntityId: 'contactId',
      relatedEntityType: CrmType.contacts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'addressType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('addressType'),
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Account.address_type,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'street',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('street'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'city',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('city'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'state',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('state'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'stateCode',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('stateCode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'country',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('country'),
      options: [],
      optionsKeyField: 'code',
      optionsNameField: 'countries',
      selectionObjectName: SelectionNames.Crm.Account.address_type,
      span: 12
    },
    // {
    //   name: "countryCode",
    //   type: FieldDataTypes.picklist,
    //   hide: true,
    //   isEditable: true,
    //   isRequired: false,
    //   isViewable: true,
    //   label: "CountryCode"
    // },
    {
      name: 'postalCode',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('postalCode'),
      span: 12
    },
    {
      name: 'geocodeAccuracy',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('geocodeAccuracy'),
      span: 12
    },
    {
      name: 'latitude',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('latitude'),
      span: 12
    },
    {
      name: 'longitude',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('longitude'),
      span: 12
    },
    {
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};
