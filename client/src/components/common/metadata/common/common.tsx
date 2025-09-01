import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

interface CommonColumnProps {
  hide?: boolean;
  isEditable?: boolean;
  isViewable?: boolean;
  kvValuesOptions?: any;
  kvKeyOptions?: any;
  label: any;
  tagOptions?: any;
}

export const getEmptyColumn = ({ span = 12 }: { span: number }): IMetadata => ({
  cellClass: 'cell',
  name: '',
  type: FieldDataTypes.empty,
  hide: true,
  isEditable: true,
  isViewable: false,
  label: '',
  span
});

export const getIsActiveColumn = ({
  hide = true,
  isEditable = false,
  isViewable = true,
  label
}: CommonColumnProps): IMetadata => ({
  cellClass: 'cell',
  name: 'isActive',
  type: FieldDataTypes.checkbox,
  hide,
  isEditable,
  isViewable,
  label,
  span: 6
});

export const getFixedColumn = ({
  hide = true,
  isEditable = false,
  isViewable = true,
  label
}: CommonColumnProps): IMetadata => ({
  cellClass: 'cell',
  name: 'fixed',
  type: FieldDataTypes.checkbox,
  hide,
  isEditable,
  isViewable,
  label,
  span: 6
});

export const getTagsColumn = ({
  hide = true,
  isEditable = false,
  isViewable = true,
  label,
  tagOptions
}: CommonColumnProps): IMetadata => ({
  cellClass: 'cell',
  name: 'tags',
  type: FieldDataTypes.tag,
  hide,
  isEditable,
  isViewable,
  label,
  options: tagOptions,
  optionsKeyField: 'id',
  optionsNameField: 'name',
  span: 24
});

export const getKvTagsColumn = ({
  hide = true,
  isEditable = false,
  isViewable = true,
  label = 'Key and Value',
  kvValuesOptions,
  kvKeyOptions
}: CommonColumnProps): IMetadata => ({
  cellClass: 'cell',
  name: 'kvTags',
  type: FieldDataTypes.picklistKey,
  hide,
  isEditable,
  isViewable,
  label,
  options: kvValuesOptions,
  keyOptions: kvKeyOptions,
  optionsKeyField: 'id',
  optionsNameField: 'name',
  span: 24
});

export const getCreatedByColumn = (): IMetadata => ({
  name: 'createdBy',
  type: FieldDataTypes.input,
  hide: true,
  isEditable: false,
  isViewable: true,
  label: 'Created By',
  span: 12
});

export const getCreatedDateColumn = (): IMetadata => ({
  name: 'createdDate',
  type: FieldDataTypes.date,
  hide: true,
  isEditable: false,
  isViewable: true,
  label: 'Created Date',
  span: 12
});

export const getLastModifiedByColumn = (): IMetadata => ({
  name: 'lastModifiedBy',
  type: FieldDataTypes.input,
  hide: true,
  isEditable: false,
  isViewable: true,
  label: 'Last Modified By',
  span: 12
});

export const getLastModifiedDateColumn = (): IMetadata => ({
  name: 'lastModifiedDate',
  type: FieldDataTypes.date,
  hide: true,
  isEditable: false,
  isViewable: true,
  label: 'Last Modified Date',
  span: 12
});
