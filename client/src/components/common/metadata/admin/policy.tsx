import { Tag } from 'antd';
import { isEmpty } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const capitalizeFirstCharacter = (msg: string) => {
  if (msg && msg.trim()) {
    return msg.charAt(0).toUpperCase() + msg.slice(1);
  } else {
    return '--';
  }
};

export const getPolicyMetadata = ({ entityDef, tagOptions = [] }: any) => {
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
      hide: false,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('isLatest'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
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
      name: 'createdBy',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('createdBy'),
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
    }
  ];
  return [...cols, ...commonColumns];
};

export const getResourcesPolicyMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'resourceName',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      isMasterDetail: true,
      label: 'Name',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'resourceType',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Type',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'action',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Action',
      span: 24,
      cellRenderer: (params: any) => {
        console.log(params);
        if (!isEmpty(params?.value)) {
          return <>{params?.value?.join(',')}</>;
          // switch (params.value) {
          //   case 'approve':
          //     return <Tag color="success">{capitalizeFirstCharacter(params.value)}</Tag>;

          //   case 'delete':
          //     return <Tag color="error">{capitalizeFirstCharacter(params.value)}</Tag>;

          //   case 'read':
          //     return <Tag color="geekblue">{capitalizeFirstCharacter(params.value)}</Tag>;

          //   case 'update':
          //     return <Tag color="warning">{capitalizeFirstCharacter(params.value)}</Tag>;

          //   default:
          //     return <Tag color="default">{capitalizeFirstCharacter(params.value)}</Tag>;
          // }
        } else {
          return <> -- </>;
        }
      }
    },
    {
      cellClass: 'cell',
      name: 'effect',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Effect',
      span: 24,
      cellRenderer: (params: any) => {
        if (params?.value && params?.value?.trim()) {
          switch (params.value) {
            case 'allow':
              return <Tag color="success">{capitalizeFirstCharacter(params.value)}</Tag>;

            default:
              return <Tag color="error">{capitalizeFirstCharacter(params.value)}</Tag>;
          }
        } else {
          return <> -- </>;
        }
      }
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Description',
      span: 24
    }
  ];
  return cols;
};

export const getNestedResourcesPolicyDetailMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'condition',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Condition',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'value',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Value',
      span: 24
    }
  ];
  return cols;
};

export const getPolicyFields = ({ allEntityDefs, ownerOptions, selectOptions, tagOptions, type }: any) => {
  switch (type) {
    case 'detailForm': {
      const detailCols: IMetadata[] = [
        {
          cellClass: 'name-cell',
          name: 'name',
          type: FieldDataTypes.input,
          hide: false,
          checkbox: true,
          isEditable: true,
          rules: [{ required: true }],
          isViewable: true,
          label: 'Name',
          minWidth: 210,
          pinned: 'left',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'isActive',
          type: FieldDataTypes.checkbox,
          hide: false,
          isEditable: true,
          isViewable: true,
          label: 'Active',
          span: 6
        },
        {
          cellClass: 'cell',
          name: 'isLatest',
          type: FieldDataTypes.checkbox,
          hide: false,
          isEditable: true,
          isViewable: true,
          label: 'Latest',
          span: 6
        },
        {
          cellClass: 'cell',
          name: 'description',
          type: FieldDataTypes.textArea,
          hide: false,
          isEditable: true,
          isViewable: true,
          label: 'Description',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'ownerId',
          type: FieldDataTypes.picklist,
          hide: false,
          isEditable: false,
          isViewable: false,
          label: 'OwnerId',
          options: ownerOptions ?? [],
          optionsKeyField: 'id',
          optionsNameField: 'name',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'ownerName',
          type: FieldDataTypes.input,
          hide: false,
          isEditable: false,
          isRelatedEntity: true,
          isViewable: false,
          label: 'Owner Name',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'tags',
          type: FieldDataTypes.tag,
          hide: true,
          isEditable: true,
          isViewable: true,
          label: 'Tags',
          options: tagOptions,
          optionsKeyField: 'id',
          optionsNameField: 'name',
          span: 12
        }
      ];
      return [...detailCols, ...commonColumns];
    }
    case 'resourceForm': {
      const accountOpts = selectOptions?.[SelectionNames.Rbac.Policy.action] ?? [];
      const effectOpts = selectOptions?.[SelectionNames.Rbac.Policy.effect] ?? [];
      const resourceTypeOtps = selectOptions?.[SelectionNames.Rbac.Policy.resource_type] ?? [];

      const resourceNames = [{ label: 'All' }, ...allEntityDefs];

      const resourceCols: IMetadata[] = [
        {
          cellClass: 'cell',
          name: 'resourceType',
          type: FieldDataTypes.picklist,
          hide: false,
          isEditable: true,
          isViewable: true,
          label: 'Resource Type',
          options: resourceTypeOtps,
          optionsKeyField: 'selectValue',
          optionsNameField: 'displayName',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'resourceName',
          type: FieldDataTypes.picklist,
          hide: false,
          checkbox: true,
          isEditable: true,
          rules: [{ required: true }],
          isViewable: true,
          label: 'Resource Name',
          options: resourceNames ?? [],
          optionsKeyField: 'label',
          optionsNameField: 'label',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'action',
          type: FieldDataTypes.picklist,
          hide: false,
          isEditable: true,
          isViewable: true,
          label: 'Action',
          options: accountOpts,
          optionsKeyField: 'selectValue',
          optionsNameField: 'displayName',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'effect',
          type: FieldDataTypes.picklist,
          hide: false,
          isEditable: true,
          isViewable: true,
          label: 'Effect',
          options: effectOpts,
          optionsKeyField: 'selectValue',
          optionsNameField: 'displayName',
          span: 12
        },
        {
          cellClass: 'cell',
          name: 'description',
          type: FieldDataTypes.textArea,
          hide: false,
          isEditable: true,
          isViewable: true,
          label: 'Description',
          span: 24
        }
      ];
      return [...resourceCols, ...commonColumns];
    }
    default:
      return [];
  }
};

export const getPolicyConditionFields = (
  name: string,
  label: string,
  typeField: string,
  index: number,
  optionList?: Array<any>,
  keyField?: string,
  nameField?: string
): IMetadata => {
  const defaultDataType: string = FieldDataTypes.input;
  return {
    name: name?.trim() ? [index, name] : '',
    label: label ?? '',
    type: typeField ?? defaultDataType,
    fieldDataType: typeField ?? defaultDataType,
    isEditable: true,
    isViewable: true,
    options: optionList ?? [],
    optionsKeyField: keyField ?? '',
    optionsNameField: nameField ?? '',
    span: 12
  };
};
