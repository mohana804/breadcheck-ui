import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getDynamicContentMetadata = (editedData: any) => {
  const labelName = editedData?.key === 'heading' ? 'H' : 'Level ';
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
      name: 'level',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Label',
      options: [
        {
          id: '1',
          name: labelName + '1'
        },
        {
          id: '2',
          name: labelName + '2'
        },
        {
          id: '3',
          name: labelName + '3'
        },
        {
          id: '4',
          name: labelName + '4'
        }
      ],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicLinkContentMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'text',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Text',
      minWidth: 260,
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'href',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Link',
      minWidth: 260,
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'target',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Target',
      options: [
        {
          id: '_blank',
          name: 'Blank'
        },
        {
          id: '_parent',
          name: 'Parent'
        },
        {
          id: '_self',
          name: 'Self'
        },
        {
          id: '_top',
          name: 'Top'
        }
      ],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicListMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'text',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Text',
      minWidth: 260,
      pinned: 'left',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicDropdownMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'value',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Value',
      minWidth: 260,
      pinned: 'left',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicImageMetadata = ({ importProps }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'file',
      type: FieldDataTypes.image,
      importProps: importProps,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: 'Image',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicVideoMetadata = ({ importProps }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'file',
      type: FieldDataTypes.image,
      importProps: importProps,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: 'Video',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicButtonContentMetadata = () => {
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
      name: 'level',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Label',
      options: [
        {
          id: '1',
          name: 'Level 1'
        },
        {
          id: '2',
          name: 'Level 2'
        },
        {
          id: '3',
          name: 'Level 3'
        },
        {
          id: '4',
          name: 'Level 4'
        }
      ],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'size',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Size',
      options: [
        {
          id: 'small',
          name: 'Small'
        },
        {
          id: 'middle',
          name: 'Middle'
        },
        {
          id: 'large',
          name: 'Large'
        }
      ],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicTagContentMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'text',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Text',
      minWidth: 260,
      pinned: 'left',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicContractContentMetadata = ({ contractList = [] }: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'contractId',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Contracts',
      options: contractList,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'sections',
      type: FieldDataTypes.picklistTag,
      hide: true,
      canFilter: true,
      isEditable: true,
      mode: 'tags',
      rules: [{ required: true }],
      isViewable: false,
      label: 'Sections',
      maxTagCount: 1,
      maxTagTextLength: 12,
      options: [
        { id: 'contract', name: 'Contract' },
        { id: 'termConditions', name: 'Term & Conditions' },
        { id: 'lineItems', name: 'Line Items' },
        { id: 'documents', name: 'Documents' }
      ],
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicCustomSectionTabMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'label',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Label',
      minWidth: 260,
      pinned: 'left',
      span: 24
    }
  ];
  return [...cols];
};

export const getDynamicCustomSectionMetadata = (): IMetadata[] => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'title',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Title',
      minWidth: 260,
      pinned: 'left',
      span: 24,
      rules: [{ required: true }]
    },
    {
      cellClass: 'name-cell',
      name: 'tabInfo',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Tab info',
      minWidth: 260,
      pinned: 'left',
      span: 24,
      rules: [{ required: true }]
    }
  ];
  return [...cols];
};
