import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getTemplateMetadata = ({
  entityDef,
  selectionMap,
  tagOptions,
  userOptions,
  templateType,
  handleDownload
}: any) => {
  const categoryOptions = selectionMap?.[SelectionNames.Template.category];

  const templateOptions: any = {
    Contract: selectionMap?.[SelectionNames.Template.contractType],
    Offer: selectionMap?.[SelectionNames.Template.offeringType],
    Invoice: selectionMap?.[SelectionNames.Template.invoiceType],
    'User Notification': selectionMap?.[SelectionNames.Template.userNotificationType],
    Approval: selectionMap?.[SelectionNames.Template.approvalType]
  };

  // const categoryOptions = selectionMap?.[SelectionNames.Clm.Contract.Template.Contract.category];
  const subCategoryOptions = selectionMap?.[SelectionNames.Clm.Contract.Template.Contract.sub_category];
  const approvalStatusOptions = selectionMap?.[SelectionNames.Clm.Contract.Template.Contract.approvalStatus];
  const languageOptions = selectionMap?.[SelectionNames.Clm.Contract.Template.Contract.language];
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Template Name',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'event',
      type: FieldDataTypes.picklist,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Category',
      options: categoryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Clm.Contract.type,
      span: 12,
      tagColor: 'geekblue'
    },
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Template Type',
      options: templateOptions?.[templateType] || [],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Clm.Contract.type,
      span: 12,
      tagColor: 'geekblue'
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'entityType',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('entityType'),
      options: [
        { label: 'Contract', value: 'Contract' },
        { label: 'Quote', value: 'Quote' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12,
      tagColor: 'purple'
    },
    {
      canFilter: true,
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
      name: 'version',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('status'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'effectiveDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: false,
      isViewableOnModal: true,
      label: nameLabelMap?.get('effectiveDate'),
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'expiryDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: false,
      isViewableOnModal: true,
      label: nameLabelMap?.get('expiryDate'),
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'fileName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('fileName'),
      span: 12,
      cellRenderer: ({ value, data }: any) => {
        if (!value || !data?.filePath) return value;
        return (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleDownload(data);
            }}
            download={value}
            rel="noopener noreferrer"
            style={{ color: '#1890ff', textDecoration: 'underline' }}
          >
            {value}
          </a>
        );
      }
    },
    {
      cellClass: 'cell',
      name: 'fileType',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('fileType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'filePath',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('filePath'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: true,
      // label: 'Status' || nameLabelMap?.get('approvalStatus'),
      label: 'Status',
      options: approvalStatusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'language',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('language'),
      options: languageOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'containerName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('containerName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'category',
      type: FieldDataTypes.picklist,
      hide: true,
      canFilter: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('category'),
      options: categoryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'subCategory',
      type: FieldDataTypes.picklist,
      hide: true,
      canFilter: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subCategory'),
      options: subCategoryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12,
      tagColor: 'lime'
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    // {
    //   cellClass: 'cell',
    //   name: 'uploadeFile',
    //   type: FieldDataTypes.file,
    //   hide: true,
    //   isEditable: true,
    //   isViewable: true,
    //   label: nameLabelMap?.get('uploadeFile'),
    //   span: 12
    // },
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
      name: 'ownerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      options: userOptions,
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
      label: nameLabelMap?.get('ownerName'),
      minWidth: 120,
      relatedEntityId: 'ownerId',
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      mode: 'tags',
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created By',
      span: 12,
      tagColor: 'purple'
    },
    {
      cellClass: 'cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created Date',
      span: 12,
      tagColor: 'purple'
    }
  ];
  return [...cols, ...commonColumns];
};
