import { FieldDataTypes } from '@/constants/app';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getUserMetadata = ({ entityDef, selectionMap, userOptions = [], tagOptions = [] }: any) => {
  const statusOptions = selectionMap?.[SelectionNames.Crm.Lead.status];

  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: false,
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
      cellClass: 'cell',
      name: 'firstName',
      type: FieldDataTypes.input,
      rules: [{ required: true }],
      hide: false,
      // icon: <RiOpenSourceFill />,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('firstName'),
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
      cellClass: 'cell',
      name: 'lastName',
      type: FieldDataTypes.input,
      rules: [{ required: true }],
      hide: false,
      // icon: <FiUsers />,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('lastName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'email',
      type: FieldDataTypes.input,
      hide: false,
      rules: [{ type: 'email', required: true }],
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('email'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'password',
      type: FieldDataTypes.password,
      hide: true,
      isEditable: true,
      isViewable: false,
      rules: [{ required: true }],
      label: 'Password',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'phone',
      type: FieldDataTypes.phoneNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('phone'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.Lead.status,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'managerId',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('managerId'),
      options: userOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      selectionObjectName: SelectionNames.Crm.Lead.status,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'managerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('managerName'),
      minWidth: 150,
      pathToObject: RouteNames.Rbac.user,
      relatedEntityId: 'managerId',
      relatedEntityType: 'user',
      entityType: 'user',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'authType',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('authType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'lastLogin',
      type: FieldDataTypes.time,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Last Login',
      span: 12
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
    }
  ];
  return [...cols, ...commonColumns];
};
