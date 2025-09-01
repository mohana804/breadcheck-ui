import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export type CustomFieldMetadata = IMetadata & {
  id: string;
  editable?: boolean;
};

const defaultPersonalInfoFields: CustomFieldMetadata[] = [
  {
    id: 'fullName',
    cellClass: 'cell',
    name: 'fullName',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please enter your full name' }],
    isViewable: true,
    label: 'Full Name',
    span: 24,
    editable: true
  },
  {
    id: 'email',
    cellClass: 'cell',
    name: 'email',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    rules: [
      { required: true, message: 'Please enter your email' },
      { type: 'email', message: 'Please enter a valid email' }
    ],
    isViewable: true,
    label: 'Email Address',
    span: 24,
    editable: true
  },
  {
    id: 'company',
    cellClass: 'cell',
    name: 'company',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please enter your company name' }],
    isViewable: true,
    label: 'Company',
    span: 24,
    editable: true
  },
  {
    id: 'position',
    cellClass: 'cell',
    name: 'position',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please enter your position' }],
    isViewable: true,
    label: 'Position',
    span: 24,
    editable: true
  },
  {
    id: 'dynamicType',
    cellClass: 'cell',
    name: 'dynamicType',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please select a dynamic type' }],
    isViewable: true,
    label: 'Dynamic Type',
    options: [
      { value: 'CLM', label: 'CLM' },
      { value: 'MSA', label: 'MSA' },
      { value: 'SOW', label: 'SOW' }
    ],
    optionsKeyField: 'value',
    optionsNameField: 'label',
    span: 24,
    editable: true
  }
];

const defaultDynamicDetailsFields: CustomFieldMetadata[] = [
  {
    id: 'dynamicTitle',
    cellClass: 'cell',
    name: 'dynamicTitle',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please enter dynamic title' }],
    isViewable: true,
    label: 'Dynamic Title',
    span: 24,
    editable: true
  },
  {
    id: 'description',
    cellClass: 'cell',
    name: 'description',
    type: FieldDataTypes.textArea,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please enter dynamic description' }],
    isViewable: true,
    label: 'Description',
    rows: 4,
    span: 24,
    editable: true
  },
  {
    id: 'startDate',
    cellClass: 'cell',
    name: 'startDate',
    type: FieldDataTypes.date,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please select start date' }],
    isViewable: true,
    label: 'Start Date',
    span: 24,
    editable: true
  },
  {
    id: 'endDate',
    cellClass: 'cell',
    name: 'endDate',
    type: FieldDataTypes.date,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please select end date' }],
    isViewable: true,
    label: 'End Date',
    span: 24,
    editable: true
  }
];

const defaultAgreementDetailsFields: CustomFieldMetadata[] = [
  {
    id: 'agreementDetails',
    cellClass: 'cell',
    name: 'agreementDetails',
    type: FieldDataTypes.textArea,
    hide: false,
    isEditable: true,
    rules: [{ required: true, message: 'Please enter agreement details' }],
    isViewable: true,
    label: 'Agreement Details',
    placeholder: 'Enter any additional details about the agreement...',
    rows: 8,
    span: 24,
    editable: true
  }
];

export const getPersonalInfoMetadata = (customFields?: CustomFieldMetadata[]): CustomFieldMetadata[] => {
  if (customFields) {
    return customFields;
  }
  return defaultPersonalInfoFields;
};

export const getDynamicDetailsMetadata = (customFields?: CustomFieldMetadata[]): CustomFieldMetadata[] => {
  if (customFields) {
    return customFields;
  }
  return defaultDynamicDetailsFields;
};

export const getAgreementDetailsMetadata = (customFields?: CustomFieldMetadata[]): CustomFieldMetadata[] => {
  if (customFields) {
    return customFields;
  }
  return defaultAgreementDetailsFields;
};

export const availableFieldTypes = [
  { value: FieldDataTypes.input, label: 'Text Input' },
  { value: FieldDataTypes.textArea, label: 'Text Area' },
  { value: FieldDataTypes.picklist, label: 'Dropdown' },
  { value: FieldDataTypes.date, label: 'Date' },
  { value: FieldDataTypes.phoneNumber, label: 'Phone Number' },
  { value: FieldDataTypes.checkbox, label: 'Checkbox' },
  { value: FieldDataTypes.radio, label: 'Radio' },
  { value: FieldDataTypes.inputNumber, label: 'Number' },
  { value: FieldDataTypes.file, label: 'File Upload' }
];

export const getDynamicWizardMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'title',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Wizard Title',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'description',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Multi-step wizard description',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'showStepIndicator',
      type: FieldDataTypes.switch,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Show Step Indicator',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicFieldMetadata = (): IMetadata[] => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'text',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Title',
      minWidth: 260,
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'fieldType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Field Type',
      options: availableFieldTypes,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'rules',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Required',
      options: [
        { value: true, label: 'Yes' },
        { value: false, label: 'No' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'span',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Column Span',
      options: [
        { value: 24, label: 'Full Width' },
        { value: 12, label: 'Half Width' },
        { value: 8, label: 'One Third' },
        { value: 6, label: 'Quarter Width' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 24
    }
  ];
  return [...cols];
};

export const getWizardStepTitleMetadata = (title: string): IMetadata[] => {
  return [
    {
      name: 'stepTitle',
      label: 'Step Title',
      type: FieldDataTypes.input,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell',
      defaultValue: title
    },
    {
      name: 'stepDescription',
      label: 'Step Description',
      type: FieldDataTypes.textArea,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell',
      rows: 3,
      placeholder: 'Enter step description (optional)'
    }
  ];
};

export const getFieldOptionsMetadata = (fieldIndex: number): IMetadata[] => {
  return [
    {
      name: `fieldOptions_${fieldIndex}`,
      label: 'Options',
      type: FieldDataTypes.textArea,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell',
      placeholder: 'Enter options separated by commas (e.g. Option 1, Option 2, Option 3)',
      isShowHelp: true
    }
  ];
};

export const getWizardFieldPropertiesMetadata = (fieldIndex: number): IMetadata[] => {
  const baseFields = [
    {
      name: `fieldLabel_${fieldIndex}`,
      label: 'Label',
      type: FieldDataTypes.input,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell'
    },
    {
      name: `fieldName_${fieldIndex}`,
      label: 'Name',
      type: FieldDataTypes.input,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell'
    },
    {
      name: `fieldType_${fieldIndex}`,
      label: 'Field Type',
      isShowHelp: true,
      type: FieldDataTypes.picklist,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell',
      options: availableFieldTypes,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      dependencies: [
        {
          field: `fieldType_${fieldIndex}`,
          condition: (value: string) => [FieldDataTypes.radio, FieldDataTypes.picklist].includes(value as any)
        }
      ]
    },
    {
      name: `fieldRequired_${fieldIndex}`,
      label: 'Required',
      type: FieldDataTypes.picklist,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell',
      options: [
        { value: true, label: 'Yes' },
        { value: false, label: 'No' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label'
    },
    {
      name: `fieldSpan_${fieldIndex}`,
      label: 'Column Span',
      type: FieldDataTypes.picklist,
      span: 24,
      isEditable: true,
      isViewable: true,
      cellClass: 'cell',
      options: [
        { value: 24, label: 'Full Width' },
        { value: 12, label: 'Half Width' },
        { value: 8, label: 'One Third' },
        { value: 6, label: 'Quarter Width' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label'
    }
  ];

  return baseFields;
};
