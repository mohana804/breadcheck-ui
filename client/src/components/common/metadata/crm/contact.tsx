import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';

export const getContactMetadata = ({ accountOptions, entityDef, parentType, selectionMap, tagOptions }: any) => {
  const genderOptions = selectionMap?.[SelectionNames.Crm.Contact.gender];
  const genderPronounOptions = selectionMap?.[SelectionNames.Crm.Contact.gender_pronouns];
  const prefixOptions = selectionMap?.[SelectionNames.Crm.Contact.prefix];
  const typeOptions = selectionMap?.[SelectionNames.Crm.Contact.type];

  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'firstName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('firstName'),
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'middleName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('middleName'),
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'lastName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('lastName'),
      rules: [{ required: true }],
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      checkbox: true,
      isEditable: false,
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
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'contactType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('contactType'),
      minWidth: 150,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Contact.gender,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'accountId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: parentType !== crm_types.accounts,
      isViewable: false,
      label: nameLabelMap?.get('accountName'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'accountName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('accountName'),
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountId',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'prefix',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('prefix'),
      options: prefixOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'suffix',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('suffix'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'phone',
      type: FieldDataTypes.phoneNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('phone'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'mobilePhone',
      type: FieldDataTypes.phoneNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('mobilePhone'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'email',
      type: FieldDataTypes.input,
      rules: [{ type: 'email' }],
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('email'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'gender',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('gender'),
      options: genderOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Contact.gender,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'genderPronouns',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('genderPronouns'),
      options: genderPronounOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Contact.gender_pronouns,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'department',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('department'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'title',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('title'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'reportsToId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('reportsToId'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'groupContact',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('groupContact'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'primary',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('primary'),
      span: 12
    },
    // {
    //   cellClass: "cell",
    //   name: "status",
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isEditable: true,
    //   isRequired: false,
    //   isViewable: true,
    //   label: nameLabelMap?.get("status"),
    // span: 12
    // },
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
    },
    {
      cellClass: 'cell',
      name: 'ownerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      options: [],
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
    }
  ];
  return [...cols, ...commonColumns];
};
