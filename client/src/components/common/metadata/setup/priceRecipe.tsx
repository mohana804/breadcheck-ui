import { InfoCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Popover } from 'antd';
import { filter, isEmpty, map } from 'lodash';

import { getLocationName } from '@/components/cpq/quote/steps/multiDimension/helper';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes, LabelNames } from '@/constants/app';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity'; // eslint-disable-line
import { IMetadata } from '@/types/common';

export const priceRecipeNameCellRenderer = (params: any) => {
  if (params.data) {
    return (
      <Flex className="gap-2 items-center">
        <Popover
          content={
            <Text level={2}>
              <span className="mr-2">Display Name:</span>
              {<b>{params.data?.displayName || '--'}</b>}
            </Text>
          }
        >
          <Button style={{ paddingInline: 'revert' }} icon={<InfoCircleOutlined />} type="text" />
        </Popover>
        <span className="truncate">{params.data?.name}</span>
      </Flex>
    );
  }
};

export const getPriceRecipeMetadata = ({
  calculatedOnOptions,
  applicationOnOptions,
  scopeValueOptions,
  dimensionFieldOptions,
  entityDef,
  selectionMap,
  tagOptions,
  priceTypeOptions,
  kvTagOptions,
  valuesOptions,
  currentProfileType,
  currentScope,
  priceListItems,
  fromTransaction = false,
  isPriceRecipe = false
}: any) => {
  // console.log(priceTypeOptions);

  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const scopeOptions = [
    ...(selectionMap?.[SelectionNames.Setup.Pl.scope] || []),
    {
      selectValue: 'quote',
      displayName: LabelNames.offer_quote
    }
  ];
  const categoryOptions =
    currentProfileType === 'cost'
      ? selectionMap?.[SelectionNames.Setup.PriceRecipe.cost_category_type]
      : selectionMap?.[SelectionNames.Setup.PriceRecipe.category];
  const applicationTypeOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.applicationType];
  const pricingStrategyOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.pricingStrategy];
  const profileTypeOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.recipe_type];
  const rebateTypeOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.recipe_rebate_type];
  const pliFieldOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.pliField];
  const relativeDateOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.recipe_relative_date];
  const useTypeOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.recipe_use_type];
  const useOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.recipe_use];
  const voucherAppOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.voucher_application];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      cellRenderer: priceRecipeNameCellRenderer,
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Name',
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'displayName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('displayName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'profileType',
      type: isPriceRecipe ? FieldDataTypes.segment : FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Profile Type',
      options: profileTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.PriceRecipe.recipe_type,
      span: 12,
      tagColor: 'volcano'
    },
    {
      cellClass: 'cell',
      name: 'clonedFromName',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      isRelatedEntity: true,
      pathToObject: RouteNames.Setup.priceRecipe,
      relatedEntityId: 'clonedFrom',
      relatedEntityType: 'Recipe',
      label: 'Cloned From',
      span: 6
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
      name: 'isStandard',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('isStandard'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'scope',
      type: isPriceRecipe ? FieldDataTypes.segment : FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Scope Type',
      options: scopeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.Pl.scope,
      span: 12,
      tagColor: 'cyan'
    },
    {
      cellClass: 'cell',
      name: 'scopeValue',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      rules: [{ required: currentScope !== SelectionNames.Setup.Pl.organization }],
      label: nameLabelMap?.get('scopeValue'),
      options: scopeValueOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'scopeValue',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('scopeValue'),
      minWidth: 100,
      pathToObject: RouteNames.Clm.contract,
      relatedEntityId: 'scopeValue',
      relatedEntityType: 'contract',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'category',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Category',
      options: categoryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12,
      tagColor: 'green'
    },
    {
      name: 'priceListItemId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Applied On',
      options: priceListItems,
      optionsKeyField: 'id',
      optionsNameField: 'productName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'priceType',
      type: isPriceRecipe ? FieldDataTypes.segment : FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Price Type',
      rules: [{ required: true }],
      // options: priceTypeOptions,
      options: fromTransaction
        ? priceTypeOptions
        : filter(
            priceTypeOptions,
            (option) => option.selectValue != SelectionNames.Setup.PriceRecipe.price_type.cumulative_range
          ),
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12,
      tagColor: 'purple'
    },
    {
      cellClass: 'cell',
      name: ['range', 'rangeType'],
      type: FieldDataTypes.segment,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('rangeType'),
      options: [
        { value: 'slab', label: 'Slab' },
        { value: 'tier', label: 'Tier' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pricingStrategy',
      type: FieldDataTypes.segment,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('pricingStrategy') || 'Price Strategy',
      options: pricingStrategyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      rules: [{ required: true }],
      selectionObjectName: SelectionNames.Setup.PriceRecipe.pricingStrategy,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'applicationType',
      type: isPriceRecipe ? FieldDataTypes.segment : FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('applicationType') || 'Application Type',
      options: applicationTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.PriceRecipe.applicationType,
      span: 12,
      tagColor: 'blue'
    },
    {
      cellClass: 'cell',
      name: 'applicationValue',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('applicationValue') || 'Application Value',
      rules: [{ required: true }],
      span: 12,
      cellRenderer: (params: any) => {
        return params?.data?.category === 'range'
          ? // <Tooltip
            //   align={{
            //     offset: ['-35%', -10],
            //     overflow: { adjustX: true, adjustY: true }
            //   }}
            //   rootClassName="tooltip-range-data"
            //   title={
            //     <Flex vertical className="w-full" gap={4}>
            //       {map(params?.data?.range?.recipeRangeTierDTOs, (item) => (
            //         <Row key={uniqueId()}>
            //           <Col span={4}>
            //             <Text>{item?.startTier}</Text>
            //           </Col>
            //           <Col span={4}>
            //             <Text>{item?.endTier}</Text>
            //           </Col>
            //           <Col span={6}>
            //             <Text>{item?.applicationType}</Text>
            //           </Col>
            //           <Col span={6}>
            //             <Text>{item?.pricingStrategy}</Text>
            //           </Col>
            //           <Col span={4}>
            //             <Text>{item?.applicationValue}</Text>
            //           </Col>
            //         </Row>
            //       ))}
            //     </Flex>
            //   }
            // >
            //   <InfoCircleOutlined style={{ color: token?.colorPrimary, fontSize: 14 }} />
            // </Tooltip>
            '--'
          : params?.data?.applicationValue;
      }
    },
    {
      cellClass: 'cell',
      name: 'rebateType',
      type: FieldDataTypes.segment,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('rebateType'),
      options: rebateTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'Empty',
      type: FieldDataTypes.empty,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: '',
      span: 12
    },
    {
      cellClass: 'cell',
      name: ['range', 'dimensionType'],
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('dimensionType'),
      options: [
        { value: 'discrete', label: 'Discrete' },
        { value: 'volume', label: 'Volume' }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      cellClass: 'cell',
      name: ['range', 'dimensionObject'],
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('dimensionObject'),
      options: [
        { value: 'LineItem', label: 'LineItem' },
        { value: 'Quote', label: LabelNames.offer_quote }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      cellClass: 'cell',
      name: ['range', 'dimensionField'],
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('dimensionField'),
      options: dimensionFieldOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pliField',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('pliField'),
      options: pliFieldOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.PriceRecipe.pliField,
      span: 12
    },
    {
      cellClass: 'cell',
      disableSortOptions: true,
      name: 'calculatedOn',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('calculatedOn'),
      options: calculatedOnOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'appliedTo',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('appliedTo') || 'Applied To',
      options: applicationOnOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'rebateCode',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('rebateCode'),
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'voucherCode',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('voucherCode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'voucherEndDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'voucherApplication',
      type: FieldDataTypes.segment,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('voucherApplication'),
      options: voucherAppOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'use',
      type: FieldDataTypes.segment,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('use'),
      options: useTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'useType',
      type: FieldDataTypes.segment,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('useType'),
      options: useOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'stackable',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('stackable'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customDate',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('customDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'validityDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('validityDate'),
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: ['expiryDate', 'relativeDate'],
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('relativeDate'),
      options: relativeDateOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 9
    },
    {
      cellClass: 'cell',
      name: ['expiryDate', 'days'],
      type: FieldDataTypes.inputNumber,
      label: nameLabelMap?.get('days') || 'Expiry Date',
      hide: false,
      isEditable: true,
      isViewable: true,
      span: 9
    },
    {
      cellClass: 'cell',
      name: 'appliedOn',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('appliedOn'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pricingCondition',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('pricingCondition'),
      options: [
        { value: 'account', label: 'Account' },
        // { value: 'contract', label: 'Contract' },
        { value: 'lineItem', label: 'LineItem' },
        { value: 'quote', label: LabelNames.offer_quote }
      ],
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractPricingTerms',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('contractPricingTerms'),
      rows: 6,
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'otherComments',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('otherComments'),
      rows: 6,
      span: 24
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
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'kvTags',
      type: FieldDataTypes.picklistKey,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Key and Value',
      options: valuesOptions,
      keyOptions: kvTagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
  // return [...cols];
};

export const getRangeMetadata = () => {
  const startTierField = {
    name: 'startTier',
    label: 'Start Tier',
    type: FieldDataTypes.inputNumber,
    isEditable: true,
    isViewable: true,
    rules: [{ required: true, message: 'Please enter Start Tier' }]
  };
  const endTierField = {
    name: 'endTier',
    label: 'End Tier',
    type: FieldDataTypes.inputNumber,
    isEditable: true,
    isViewable: true,
    rules: [{ required: true, message: 'Please enter End Tier' }]
  };
  const appValueField = {
    name: 'applicationValue',
    type: FieldDataTypes.inputNumber,
    hide: false,
    isEditable: true,
    isViewable: true,
    rules: [{ required: true }]
  };
  const cols: IMetadata[] = [startTierField, endTierField, appValueField];

  return cols;
};

// eslint-disable-next-line no-unused-vars
export const getCriteriaMetaDataFromRecipe = ({
  attributes,
  attributeValues,
  criteriaName,
  fieldOptions,
  currentField,
  valueOptions,
  kvTagOptions,
  currentObject,
  isWorkflow,
  objectType,
  isApprovalMatrix,
  currentOperatorKey
}: any) => {
  const options = !isWorkflow
    ? !criteriaName
      ? [
          { selectValue: 'lineItem', displayName: 'LineItem' },
          { selectValue: 'productLine', displayName: 'ProductLine' }
        ]
      : criteriaName === 'pricingCondition'
        ? [
            { selectValue: 'account', displayName: 'Account' },
            // { selectValue: 'contract', displayName: 'Contract' },
            { selectValue: 'lineItem', displayName: 'LineItem' },
            { selectValue: 'quote', displayName: LabelNames.offer_quote }
          ]
        : [
            { selectValue: 'account', displayName: 'Account' },
            { selectValue: 'lineItem', displayName: 'LineItem' },
            { selectValue: 'productLine', displayName: 'ProductLine' },
            { selectValue: 'attribute', displayName: 'Attribute' }
          ]
    : [{ selectValue: objectType.toLowerCase(), displayName: objectType }];

  const cols: IMetadata[] = [
    ...(!isApprovalMatrix
      ? [
          {
            cellClass: 'cell',
            name: 'object',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: false,
            label: 'Select Object',
            options,
            optionsKeyField: 'selectValue',
            optionsNameField: 'displayName',
            span: 5
          }
        ]
      : []),
    ...(currentObject !== 'attribute'
      ? [
          {
            cellClass: 'cell',
            name: 'field',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: false,
            // rules: [{ required: true }],
            options: isApprovalMatrix
              ? [
                  { selectValue: 'department', displayName: 'Department' },
                  { selectValue: 'role', displayName: 'Role' },
                  { selectValue: 'region', displayName: 'Region' }
                ]
              : fieldOptions,
            optionsKeyField: 'selectValue',
            optionsNameField: 'displayName',
            span: 6
          }
        ]
      : []),
    ...(currentField == 'kvTags' || currentObject === 'attribute'
      ? [
          {
            cellClass: 'cell',
            name: ['value', 'key'],
            type: FieldDataTypes.picklist,
            label: 'Key',
            options:
              currentObject === 'attribute'
                ? map(attributes, (item) => ({ name: item.name, id: item.name }))
                : kvTagOptions,
            optionsKeyField: 'id',
            optionsNameField: 'name',
            isEditable: true,
            isViewable: false,
            span: currentObject === 'attribute' ? 9 : 6
          },
          {
            cellClass: 'cell',
            name: ['value', 'value'],
            type: FieldDataTypes.picklist,
            label: 'Value',
            options:
              currentObject === 'attribute'
                ? map(attributeValues, (item) => ({ name: item.name, id: item.name }))
                : valueOptions,
            optionsKeyField: 'id',
            optionsNameField: 'name',
            isEditable: true,
            isViewable: false,
            span: currentObject === 'attribute' ? 10 : 6
          }
        ]
      : [
          {
            cellClass: 'cell',
            name: 'operator',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: false,
            // rules: [{ required: true }],
            options: isApprovalMatrix
              ? [
                  { selectValue: 'contains', displayName: 'contains' },
                  { selectValue: 'equals', displayName: 'equals' }
                ]
              : [
                  { selectValue: 'contains', displayName: 'IN' },
                  { selectValue: '>', displayName: '>' },
                  { selectValue: '<', displayName: '<' },
                  { selectValue: '>=', displayName: '>=' },
                  { selectValue: '<=', displayName: '<=' },
                  { selectValue: '==', displayName: '==' },
                  { selectValue: '!=', displayName: '!=' }
                ],
            optionsKeyField: 'selectValue',
            optionsNameField: 'displayName',
            span: 3
          },
          {
            cellClass: 'cell',
            name: 'value',
            type:
              currentOperatorKey == 'contains'
                ? FieldDataTypes.tag
                : isEmpty(valueOptions)
                  ? FieldDataTypes.input
                  : FieldDataTypes.picklist,
            label: 'Value',
            options: valueOptions,
            optionsKeyField: 'id',
            optionsNameField: 'name',
            isEditable: true,
            isViewable: false,
            span: 8
          }
        ]),
    ...(isApprovalMatrix
      ? [
          {
            cellClass: 'cell',
            name: 'annotation',
            type: FieldDataTypes.input,
            hide: false,
            isEditable: true,
            isViewable: true,
            isViewableOnModal: false,
            label: 'Annotation',
            sortable: false,
            span: 6
          }
        ]
      : [])
  ];

  return cols;
};

export const getGetSectionMetadata = ({
  selectionMap,
  productOptions,
  timeDimensionOptions,
  locationDimensionOptions
}: any) => {
  const applicationTypeOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.applicationType];
  const pricingStrategyOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.pricingStrategy];
  return [
    {
      name: 'productId',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      options: productOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'productName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      options: productOptions,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pricingStrategy',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      options: pricingStrategyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.PriceRecipe.pricingStrategy,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'applicationType',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      options: applicationTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.PriceRecipe.applicationType,
      span: 12,
      tagColor: 'blue'
    },
    {
      cellClass: 'cell',
      name: 'applicationValue',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      span: 12
    },
    {
      name: 'requiredQuantity',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      span: 12
    },
    {
      name: 'timeDimensionName',
      label: 'Time Dimension',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      options: timeDimensionOptions,
      optionsKeyField: 'name',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'locationDimensionNames',
      label: 'Location Dimensions',
      type: FieldDataTypes.tag,
      hide: false,
      isEditable: true,
      isViewable: true,
      options: map(locationDimensionOptions, (l) => ({ ...l, name: getLocationName(l) })),
      optionsKeyField: 'name',
      optionsNameField: 'name',
      span: 12
    }
  ];
};

export const getDimensionSectionMetadata = ({
  currentPriceType,
  selectionMap,
  timeDimensionOptions,
  locationDimensionOptions
}: any) => {
  const fields: IMetadata[] = [];
  const rangeDimsOptions = selectionMap?.[SelectionNames.Setup.PriceRecipe.range.dimension_type];

  // eslint-disable-next-line no-unused-vars
  const SELECTED_FIELD: IMetadata = {
    cellClass: 'cell',
    name: 'selected',
    type: FieldDataTypes.checkbox,
    hide: false,
    isEditable: true,
    // rules: [{ required: true }],
    isViewable: true,
    label: '',
    span: 2
  };

  const TIME_DIMENSION_FIELD: IMetadata = {
    name: 'dimensionName',
    label: 'Time Dimension',
    type: FieldDataTypes.picklist,
    // isDisabled: true,
    hide: false,
    isEditable: true,
    isViewable: true,
    options: timeDimensionOptions,
    optionsKeyField: 'name',
    optionsNameField: 'name',
    span: 11
  };

  const LOCATION_DIMENSIONS_FIELD: IMetadata = {
    cellClass: 'cell',
    name: 'locations',
    label: 'Location Dimensions',
    type: FieldDataTypes.tag,
    hide: false,
    isEditable: true,
    isViewable: true,
    options: map(locationDimensionOptions, (l) => ({ ...l, name: getLocationName(l) })),
    optionsKeyField: 'name',
    optionsNameField: 'name',
    span: 11
  };

  const RANGE_TYPE_FIELD: IMetadata = {
    cellClass: 'cell',
    name: 'type',
    type: FieldDataTypes.segment,
    hide: true,
    isEditable: true,
    isViewable: true,
    label: 'Type',
    options: rangeDimsOptions,
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    span: 12
  };

  if (
    currentPriceType !== SelectionNames.Setup.PriceRecipe.price_type.cumulative_range &&
    currentPriceType !== SelectionNames.Setup.PriceRecipe.price_type.phase_recurrent
  ) {
    fields.push(TIME_DIMENSION_FIELD, LOCATION_DIMENSIONS_FIELD);
  } else {
    fields.push(TIME_DIMENSION_FIELD, RANGE_TYPE_FIELD);
  }
  return fields;
};
