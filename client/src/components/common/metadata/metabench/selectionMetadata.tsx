import { FieldDataTypes } from '@/constants/app';
import { commonColumns } from '@/helpers/common/entity';
import { IMetadata, ITag } from '@/types/common';

export const getSelectionMetadata = ({
  tagOptions,
  objectNameOptions
}: {
  tagOptions?: ITag[];
  objectNameOptions?: { name: string }[];
}) => {
  const cols: IMetadata[] = [
    {
      name: 'displayName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      span: 24
    },
    {
      name: 'selectId',
      type: FieldDataTypes.input,
      isEditable: true,
      hide: false,
      label: 'Select Id',
      rules: [{ required: true }],
      isViewable: true,
      span: 24
    },
    {
      name: 'selectValue',
      type: FieldDataTypes.input,
      hide: false,
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      span: 24
    },
    {
      name: 'objectName',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      options: objectNameOptions,
      optionsKeyField: 'name',
      optionsNameField: 'name',
      isViewable: true,
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: true,
      isViewable: true,
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
    // {
    //   cellClass: 'cell',
    //   name: 'lastmodifieddate',
    //   type: FieldDataTypes.datetime,
    //   hide: true,
    //   isEditable: false,
    //   isViewable: true,
    //   span: 12
    // }
  ];
  return [...cols, ...commonColumns.map((c) => ({ ...c, isEditable: false }))];
};
