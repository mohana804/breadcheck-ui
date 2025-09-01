import { Tag } from 'antd';
import { includes, join, map } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

import { getEmptyColumn, getIsActiveColumn, getKvTagsColumn, getTagsColumn } from '../common';

export const classificationL1Options = [
  { id: 'HW', name: 'HW' },
  { id: 'SW', name: 'SW' },
  { id: 'deploymentAndProfessionalServices', name: 'Deployment & Professional Services' },
  { id: 'careServices', name: 'Care Services' },
  { id: 'siop', name: 'SIOP' },
  { id: 'managedServices', name: 'Managed Services' },
  { id: 'xaas', name: 'Xaas' }
];
export const classificationL2Options = [
  { id: 'HW', name: 'HW' },
  { id: 'thirdPartHw', name: 'Third Party HW' },
  { id: 'customerSpecificHW', name: 'Customer Specific HW' },
  { id: 'RTU', name: 'RTU' },
  { id: 'upgradeFeesSWRU', name: 'Upgrade Fees (SWRU)' },
  { id: 'SRS', name: 'SRS' },
  { id: 'thirdPartSw', name: 'Third Party SW' },
  { id: 'customerSpecificSW', name: 'Customer Specific SW' },
  { id: 'deployment', name: 'Deployment' },
  { id: 'professionServices', name: 'Profession Services' },
  { id: 'projectManagement', name: 'Project Management' },
  { id: 'hardwareSupport', name: 'Hardware Support' },
  { id: 'softwareSupport', name: 'Software Support' },
  { id: 'fieldServices', name: 'Field Services' },
  { id: 'hwExtendedWarranty', name: 'HW Extended Warranty' },
  { id: 'swExtendedWarranty', name: 'SW Extended Warranty' },
  { id: 'networkBuildAndImplementation', name: 'Network Build & Implementation' },
  { id: 'managedServices', name: 'Managed Services' },
  { id: 'l2ToBeDevelopedExtended', name: 'L2 to be developed/extended' },
  { id: 'xaas', name: 'Xaas' }
];

export const classificationL3Options = [
  { id: 'base', name: 'Base' },
  { id: 'electronic', name: 'Electronic' },
  { id: 'hW3rd', name: 'HW 3rd' },
  { id: 'premiumSw', name: 'Premium SW' },
  { id: 'standardSwStd', name: 'Standard SW (STD)' },
  { id: 'nonVisibleLicenseMaintenance', name: 'Non-visible License/Maintenance' },
  { id: 'sWReleaseSubscription', name: 'SW Release Subscription' },
  { id: 'sW3rd', name: 'SW 3rd' },
  { id: 'deploy', name: 'Deploy' },
  { id: 'integrate', name: 'Integrate' },
  { id: 'maintain', name: 'Maintain' },
  { id: 'swMaintenance', name: 'SW Maintenance' }
];

export const cfeStatusOptions = [
  { value: 'InPreparation', label: 'In Preparation' },
  { value: 'Submitted', label: 'Submitted' },
  { value: 'Contracted', label: 'Contracted' },
  { value: 'Obselete', label: 'Obselete' },
  { value: 'Productized', label: 'Productized' }
];

export const getNameColumn = ({ showCheckbox, label }: { showCheckbox?: boolean; label: string }): IMetadata => ({
  canFilter: true,
  cellClass: 'name-cell',
  checkbox: showCheckbox,
  name: 'name',
  type: FieldDataTypes.input,
  hide: false,
  isEditable: true,
  rules: [{ required: true }],
  isViewable: true,
  label,
  minWidth: 260,
  span: 12,
  tagColor: 'blue'
});

export const getProductFamilyColumn = ({
  familyOptions,
  onFamilyChange
}: {
  familyOptions: any;
  onFamilyChange?: any;
}): IMetadata => ({
  canFilter: true,
  cellClass: 'cell',
  name: 'productFamilyId',
  type: FieldDataTypes.picklistTag,
  hide: true,
  isEditable: true,
  isViewable: false,
  label: 'Family',
  onChange: onFamilyChange,
  options: familyOptions,
  optionsKeyField: 'id',
  optionsNameField: 'name',
  span: 12
});

export const getProductCodeColumn = ({
  codeOptions,
  id,
  productCode,
  label
}: {
  codeOptions: any;
  id: any;
  productCode: any;
  label: string;
}): IMetadata => ({
  cellClass: 'cell',
  name: 'productCode',
  type: FieldDataTypes.picklistTag,
  hide: false,
  isEditable: true,
  rules: [
    { required: true },
    {
      validator: (rule, value) => {
        const allCodes = map(codeOptions, (op) => op.value);
        if (!id && includes(allCodes, value[0]) && value[0] !== productCode) {
          return Promise.reject(new Error('This product code already exists.'));
        }
        return Promise.resolve();
      }
    }
  ],
  isViewable: true,
  label,
  options: codeOptions,
  optionsKeyField: 'key',
  optionsNameField: 'value',
  maxOptionCount: 1,
  span: 12,
  tagColor: 'volcano'
});

export const getProductMetadata = ({
  id,
  productCode,
  codeOptions,
  entityDef,
  familyOptions,
  onFamilyChange,
  // selectionMap,
  tagOptions,
  kvTagOptions,
  valuesOptions,
  showCheckbox
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  // const modelOptions = selectionMap?.[SelectionNames.Setup.Product.model];
  // const typeOptions = selectionMap?.[SelectionNames.Setup.Product.type];

  const getVersionColumn = (): IMetadata => ({
    name: 'version',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('version'),
    span: 12
  });

  const getValidityDateColumn = (): IMetadata => ({
    name: 'validityDate',
    type: FieldDataTypes.date,
    hide: false,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('validityDate'),
    span: 12
  });

  const getStatusColumn = (): IMetadata => ({
    name: 'status',
    type: FieldDataTypes.picklist,
    hide: true,
    isEditable: true,
    isViewable: false,
    label: 'Status',
    options: cfeStatusOptions,
    optionsKeyField: 'value',
    optionsNameField: 'label',
    // rules: [{ required: true, message: 'Please Select a Status' }],
    span: 12
  });

  // eslint-disable-next-line no-unused-vars
  const getTypeColumn = (typeOptions: any): IMetadata => ({
    canFilter: true,
    cellClass: 'cell',
    name: 'type',
    type: FieldDataTypes.picklist,
    hide: true,
    isEditable: true,
    rules: [{ required: true }],
    isViewable: false,
    label: nameLabelMap?.get('type'),
    options: typeOptions,
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    selectionObjectName: SelectionNames.Setup.Product.type,
    isApprovalStatus: true,
    span: 12
  });

  const getClonedFromColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'clonedFromName',
    type: FieldDataTypes.text,
    hide: true,
    isEditable: false,
    isViewable: true,
    isRelatedEntity: true,
    pathToObject: RouteNames.Setup.product,
    relatedEntityId: 'clonedFrom',
    relatedEntityType: 'cfe',
    label: 'Cloned From',
    span: 12
  });

  // eslint-disable-next-line no-unused-vars
  const getModelColumn = (modelOptions: any): IMetadata => ({
    canFilter: true,
    cellClass: 'cell',
    name: 'model',
    type: FieldDataTypes.picklist,
    hide: true,
    isEditable: true,
    rules: [{ required: true }],
    isViewable: true,
    label: nameLabelMap?.get('model'),
    options: modelOptions,
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    selectionObjectName: SelectionNames.Setup.Product.model,
    isApprovalStatus: true,
    isHideIcon: true,
    span: 12
  });

  const getProductFamilyNameColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'productFamilyName',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('productFamilyName'),
    minWidth: 150,
    span: 12
  });

  const getProductTypeColumn = (): IMetadata => ({
    cellClass: 'cell',
    cellRenderer: (params: any) => {
      const types = join(params.data?.productTypes, ', ');
      return <Tag color="purple">{types}</Tag>;
    },
    name: 'productTypes',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('productTypes') || 'Types',
    options: classificationL1Options,
    optionsKeyField: 'id',
    optionsNameField: 'name',
    span: 12,
    tagColor: 'purple'
  });

  const getProductServiceIdColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'productServiceId',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('productServiceId'),
    span: 12
  });

  const getProductServiceDescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'productServiceDescription',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('productServiceDescription'),
    span: 12
  });

  const getProfitCenterIdColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'profitCenterId',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('profitCenterId'),
    span: 12
  });

  const getProfitCenterDescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'profitCenterDescription',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('profitCenterDescription'),
    span: 12
  });

  const getProductUOMColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'productUOM',
    type: FieldDataTypes.picklist,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('productUOM'),
    options: [{ key: 'each', value: 'Each' }],
    optionsKeyField: 'key',
    optionsNameField: 'value',
    span: 12
  });

  const getClassificationL1Column = (): IMetadata => ({
    cellClass: 'cell',
    name: 'classificationL1',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('classificationL1'),
    options: classificationL1Options,
    optionsKeyField: 'id',
    optionsNameField: 'name',
    span: 12,
    tagColor: 'blue'
  });

  const getClassificationL2Column = (): IMetadata => ({
    cellClass: 'cell',
    name: 'classificationL2',
    type: FieldDataTypes.picklist,
    hide: false,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('classificationL2'),
    options: classificationL2Options,
    optionsKeyField: 'id',
    optionsNameField: 'name',
    span: 12,
    tagColor: 'orange'
  });

  const getClassificationL3Column = (): IMetadata => ({
    cellClass: 'cell',
    name: 'classificationL3',
    type: FieldDataTypes.picklist,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('classificationL3'),
    options: classificationL3Options,
    optionsKeyField: 'id',
    optionsNameField: 'name',
    span: 12
  });

  const getHasAttributesColumn = (): IMetadata => ({
    canFilter: true,
    cellClass: 'cell',
    name: 'hasattributes',
    type: FieldDataTypes.checkbox,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('hasattributes'),
    span: 12
  });

  const getAddOnColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'addOn',
    type: FieldDataTypes.checkbox,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('addOn'),
    span: 12
  });

  const getIsSearchableColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'isSearchable',
    type: FieldDataTypes.checkbox,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('isSearchable'),
    span: 12
  });

  const getDescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'description',
    type: FieldDataTypes.textArea,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: nameLabelMap?.get('description'),
    span: 24
  });

  const getL1CodeColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l1Code',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: 'L1 Code',
    span: 12
  });

  const getL1DescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l1Description',
    type: FieldDataTypes.textArea,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l1Description'),
    span: 24
  });

  const getL2BGCodeColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l2BGCode',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: 'L2 BG Code',
    span: 12
  });

  const getL2BGDescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l2BGDescription',
    type: FieldDataTypes.textArea,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l2BGDescription'),
    span: 24
  });

  const getL3BGCodeColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l3BGCode',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l3BGCode'),
    span: 12
  });

  const getL3BGDescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l3BGDescription',
    type: FieldDataTypes.textArea,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l3BGDescription'),
    span: 24
  });

  const getL4BG1CodeColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l4BG1Code',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l4BG1Code'),
    span: 12
  });

  const getL4BG1DescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l4BG1Description',
    type: FieldDataTypes.textArea,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l4BG1Description'),
    span: 24
  });

  const getL5BG2CodeColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l5BG2Code',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l5BG2Code'),
    span: 12
  });

  const getL5BG2DescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l5BG2Description',
    type: FieldDataTypes.textArea,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l5BG2Description'),
    span: 24
  });

  const getL6BG3CodeColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l6BG3Code',
    type: FieldDataTypes.input,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l6BG3Code'),
    span: 12
  });

  const getL6BG3DescriptionColumn = (): IMetadata => ({
    cellClass: 'cell',
    name: 'l6BG3description',
    type: FieldDataTypes.textArea,
    hide: true,
    isEditable: false,
    isViewable: true,
    label: nameLabelMap?.get('l6BG3description'),
    span: 24
  });

  const cols: IMetadata[] = [
    getNameColumn({ showCheckbox, label: nameLabelMap?.get('name') }),
    getStatusColumn(),
    // getTypeColumn(typeOptions),
    // getModelColumn(modelOptions),
    getClonedFromColumn(),
    getVersionColumn(),
    getValidityDateColumn(),
    getProductFamilyColumn({ familyOptions, onFamilyChange }),
    getProductFamilyNameColumn(),
    getProductCodeColumn({ codeOptions, id, productCode, label: nameLabelMap?.get('productCode') }),
    getProductTypeColumn(),
    getProductServiceIdColumn(),
    getProductServiceDescriptionColumn(),
    getProfitCenterIdColumn(),
    getProfitCenterDescriptionColumn(),
    getProductUOMColumn(),
    getClassificationL1Column(),
    getClassificationL2Column(),
    getClassificationL3Column(),
    getIsActiveColumn({ label: nameLabelMap?.get('isActive') }),
    getHasAttributesColumn(),
    getAddOnColumn(),
    getIsSearchableColumn(),
    getTagsColumn({ label: nameLabelMap?.get('fixed'), tagOptions }),
    getKvTagsColumn({
      isEditable: true,
      kvValuesOptions: valuesOptions,
      kvKeyOptions: kvTagOptions,
      label: nameLabelMap?.get('kvTags') || 'Kv Tags'
    }),
    getEmptyColumn({ span: 8 }),
    getDescriptionColumn(),
    getL1CodeColumn(),
    getL1DescriptionColumn(),
    getL2BGCodeColumn(),
    getL2BGDescriptionColumn(),
    getL3BGCodeColumn(),
    getL3BGDescriptionColumn(),
    getL4BG1CodeColumn(),
    getL4BG1DescriptionColumn(),
    getL5BG2CodeColumn(),
    getL5BG2DescriptionColumn(),
    getL6BG3CodeColumn(),
    getL6BG3DescriptionColumn()
  ];
  return [...cols, ...commonColumns];
};

export const getProductAdvancedMetadata = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'minQuantity',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('minQuantity'),
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'maxQuantity',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('maxQuantity'),
      minWidth: 260,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'defaultQuantity',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('defaultQuantity'),
      minWidth: 260,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'isDefaultOption',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Default Option',
      minWidth: 260,
      span: 6
    },
    {
      cellClass: 'name-cell',
      name: 'autoUpdateQuantity',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('autoUpdateQuantity'),
      minWidth: 260,
      span: 6
    }
  ];
  return [...cols];
};

export const getProductSimpleMetadata = ({ selectionMap }: any) => {
  const modelOptions = selectionMap?.[SelectionNames.Setup.Product.model];
  const typeOptions = selectionMap?.[SelectionNames.Setup.Product.type];

  const cols: IMetadata[] = [
    {
      canFilter: true,
      cellClass: 'name-cell',
      checkbox: true,
      name: 'priceListItem',
      placeholder: '$ 00.00',
      size: 'large',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true, message: 'Please enter price' }],
      isViewable: true,
      span: 24
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'model',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      options: modelOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.model,
      isApprovalStatus: true,
      isHideIcon: true,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Product.type,
      isApprovalStatus: true,
      span: 12
    }
  ];
  return [...cols];
};
