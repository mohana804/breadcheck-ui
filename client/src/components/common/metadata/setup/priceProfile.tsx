import { InfoCircleOutlined } from '@ant-design/icons';
import { Tag, Tooltip } from 'antd';
import { startCase } from 'lodash';

import { getStepOptions, mapPickListOptions } from '@/components/setup/priceProfile/helper';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

export const getPriceProfileMetadata = ({ entityDef, selectionMap }: any, showAuditing: boolean = false) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const scopeOptions = selectionMap?.[SelectionNames.Setup.Pl.scope];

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
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      cellRenderer: (params: any) => {
        return (
          <Tag color={params.data?.type === 'price' ? 'success' : 'blue'}>{startCase(params.data?.type) || '--'}</Tag>
        );
      },
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('type'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'scope',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('scope'),
      options: scopeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Setup.PriceProfile.scope,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('status'),
      span: 6,
      tagColor: 'purple'
    },
    {
      cellClass: 'cell',
      name: 'isStandard',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isStandard'),
      span: 6
    }
  ];

  if (showAuditing) {
    return [...cols, ...commonColumns];
  }
  // return [...cols, ...commonColumns];
  return [...cols];
};

export const getCreatePriceProfileMetadata = (enableIsStandard: boolean = false, mode: any, type: string) => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true, message: 'Please Enter a Name' }],
      span: 24
    },
    {
      name: 'scope',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      options: mapPickListOptions(['organization', 'partner', 'enterprise']),
      optionsKeyField: 'id',
      optionsNameField: 'name',
      rules: [{ required: true, message: 'Please Select a Scope' }],
      span: 24
    },
    {
      name: 'type',
      type: FieldDataTypes.picklist,
      isDisabled: mode == Mode.Edit,
      isEditable: true,
      isViewable: true,
      options: mapPickListOptions(['price', 'cost']),
      optionsKeyField: 'id',
      optionsNameField: 'name',
      rules: [{ required: true, message: 'Please Select a Type' }],
      span: 24
    },
    ...(type === 'cost'
      ? [
          {
            name: 'subType',
            type: FieldDataTypes.picklist,
            isDisabled: mode == Mode.Edit,
            isEditable: true,
            isViewable: true,
            options: mapPickListOptions(['fixedCost', 'variable/Usage']),
            optionsKeyField: 'id',
            optionsNameField: 'name',
            rules: [{ required: true, message: 'Please Select a Type' }],
            span: 24
          }
        ]
      : []),
    {
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      isEditable: false,
      isViewable: true,
      // rules: [{ required: true }],
      span: 12
    },
    {
      name: 'isStandard',
      type: FieldDataTypes.checkbox,
      isDisabled: enableIsStandard,
      isEditable: true,
      isViewable: true,
      span: 12
    }
  ];
  return [...cols];
};

export const getListPriceMetadata = (
  editedData: any,
  selectionMap: any,
  allContractsQuery: any,
  priceProfileType: any,
  standardPriceProfile: any
) => {
  const cols: IMetadata[] = [
    {
      label: 'Name',
      name: 'pricePoint',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      labelRenderer:
        editedData.pricePoint == 'Reference Price' ? (
          <>
            Name
            <Tooltip
              className="ml-2"
              title="For standlone PLI price is applied and for Bundle Rollup option shall be applied."
            >
              <InfoCircleOutlined style={{ color: 'blue', fontSize: 16 }} />
            </Tooltip>
          </>
        ) : undefined,
      span: 12
    },
    {
      label: 'Display Name',
      name: 'displayName',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      span: 12
    },
    // {
    //   label: 'Pricing Method',
    //   name: 'pricingMethod',
    //   type: FieldDataTypes.picklist,
    //   isEditable: true,
    //   isViewable: true,
    //   options: getStepOptions(selectionMap, priceProfileType),
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   span: 24
    // },

    {
      label: 'Price Point',
      name: 'pricingPricePoint',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: editedData.pricingMethod == 'price_point',
      options: standardPriceProfile?.steps || [],
      optionsKeyField: 'pricePoint',
      optionsNameField: 'pricePoint',
      span: 24
    }
    // {
    //   label: 'PLI Field',
    //   name: 'pliField',
    //   type: FieldDataTypes.picklist,
    //   isEditable: true,
    //   isViewable: editedData.pricingMethod == 'PLI',
    //   options: getStepOptions(selectionMap, 'pliField'),
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   span: 24
    // }
    // {
    //   label: 'Price Setting',
    //   name: 'category',
    //   type: FieldDataTypes.picklist,
    //   isEditable: true,
    //   isViewable: editedData.pricingMethod == 'price_recipe',
    //   options: getStepOptions(selectionMap, 'category'),
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   span: 24
    // },
    // {
    //   label: 'Scope',
    //   name: 'scope',
    //   type: FieldDataTypes.picklist,
    //   isEditable: true,
    //   isViewable: editedData.pricingMethod == 'price_recipe' || editedData.pricingMethod == 'PLI',
    //   options: getStepOptions(selectionMap, 'scope'),
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   span: 24
    // },
    // {
    //   label: 'Scope Value',
    //   name: 'scopeValue',
    //   type: FieldDataTypes.picklist,
    //   isEditable: true,
    //   isViewable: editedData.pricingMethod == 'price_recipe' || editedData.pricingMethod == 'PLI',
    //   options: allContractsQuery?.data?.data || [],
    //   optionsKeyField: 'id',
    //   optionsNameField: 'name',
    //   span: 24
    // }
  ];
  return [...cols];
};

export const getPriceProfileCriteriaMetaData = ({ priceProfileType, selectionMap, pricingSetting }: any) => {
  const cols: IMetadata[] = [
    {
      name: 'pricingSetting',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: false,
      rules: [{ required: true }],
      options: [
        ...getStepOptions(selectionMap, priceProfileType),
        { selectValue: 'previous_price_point', displayName: 'Previous Price Point' }
      ],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 24
    },
    {
      name: 'pliValue',
      type: FieldDataTypes.picklist,
      isEditable: pricingSetting == 'PLI',
      isViewable: pricingSetting == 'PLI',
      rules: [{ required: true }],
      options: [...getStepOptions(selectionMap, 'pliField'), { selectValue: 'cost', displayName: 'Cost' }],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 24
    },
    {
      name: 'operator',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: pricingSetting !== 'price_recipe',
      isViewable: false,
      options: selectionMap?.[SelectionNames.Approval.operator],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      name: 'value',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: pricingSetting !== 'price_recipe',
      isViewable: false,
      span: 12
    }
  ];

  return cols;
};

export const getVariableOrUsageMetadata = (familyOptions: any[], pricingMethod: string) => {
  const metadata: IMetadata[] = [
    {
      label: 'Name',
      name: 'pricePoint',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      span: 24
    },
    {
      label: 'Display Name',
      name: 'displayName',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      span: 24
    },
    {
      label: 'Pricing Method',
      name: 'pricingMethod',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      options: mapPickListOptions(['productFamily', 'margin']),
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 24
    },
    ...(pricingMethod === 'productFamily'
      ? [
          {
            name: 'scopeValue',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: false,
            label: 'Product Family',
            options: familyOptions,
            optionsKeyField: 'id',
            optionsNameField: 'name',
            span: 24
          }
        ]
      : [])

    // ...(pricingMethod === 'margin'
    //   ? [
    //       {
    //         name: 'scopeValue',
    //         type: FieldDataTypes.inputNumber,
    //         isEditable: true,
    //         isViewable: false,
    //         label: 'Margin',
    //         span: 24
    //       }
    //     ]
    //   : [])
  ];

  return metadata;
};
