import { ICellRendererParams } from 'ag-grid-community';
import { each, filter, find, findIndex, includes, keys, startCase } from 'lodash';

import { inputCellRenderer } from '@/components/common/table/inputCellRenderer';
import { selectCellRenderer } from '@/components/common/table/selectCellRenderer';
import { FormItemType } from '@/components/common2/form/type/form.type';
import {
  MATRIX_ENTRY_ADJ_TYPE,
  MATRIX_ENTRY_ADJ_TYPE_KEY,
  MATRIX_ENTRY_ADJ_VALUE,
  MATRIX_ENTRY_ADJ_VALUE_KEY,
  MATRIX_ENTRY_APPLIED_ON,
  MATRIX_ENTRY_APPLIED_ON_KEY,
  MATRIX_ENTRY_IS_ACTIVE_KEY
} from '@/components/setup/product/stepper/helper';
import { ATTRIBUTE_OBJ, FORM_SEPARATOR, MIN, MAX } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { ISelectionOptions } from '@/types/metabench/metabench';
import { IMetadataV2 } from '@/types/metadata';
import { IAttributeGroup, IAttributeValue, IPriceDimension, ProductModelType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IUnitOfMeasure } from '@/types/setup/uom';
import { camelCaseToTitleChange } from '@/utils/commonUtils';

export const getAttributeValuesById = (allAttributeValues: IAttributeValue[], attrId: string) => {
  const attributeValues = filter(allAttributeValues, (item) => item.attribute.id === attrId);
  return {
    attribute: attributeValues[0]?.attribute,
    attributeValues
  };
};

type MapMatrixEntryMetadataParams = {
  model: string;
  attrGrps: IGroupTemplate[];
  dimensions: IPriceDimension[];
  priceUoMOptions: IUnitOfMeasure[];
  attributeValues: IAttributeValue[];
  selectionOptions: ISelectionOptions;
  vrEligibleFieldValue: string;
};
export const mapMatrixEntryMetadata = ({
  model,
  attrGrps,
  dimensions,
  priceUoMOptions,
  attributeValues,
  selectionOptions,
  vrEligibleFieldValue
}: MapMatrixEntryMetadataParams) => {
  const adjTypeOptions = selectionOptions?.[SelectionNames.Matrix.adjustment_type] || [];
  const appliedOnOptions = selectionOptions?.[SelectionNames.Matrix.applied_on] || [];
  const metadata: IMetadataV2[] = [];

  // DIMENSION FIELDS
  each(dimensions, (dimension) => {
    // ATTRIBUTE_OBJ
    if (dimension.dimensionObject === ATTRIBUTE_OBJ) {
      if (model.toLowerCase() === ProductModelType.Consumption.toLowerCase()) {
        each([MIN, MAX], (minMax) => {
          metadata.push({
            name: minMax,
            type: FormItemType.TEXT,
            label: minMax,
            tableColDef: {
              cellRenderer: (params: ICellRendererParams) => inputCellRenderer({ field: minMax, params })
            }
          });
        });
      }
      each(dimension.attributeGroupDimensions, (agDimension) => {
        const agTemplate = find(attrGrps, (each) => each.id === agDimension.groupTemplateId);
        const attributes = agDimension.attributeIds
          .map((attrId) => getAttributeValuesById(attributeValues ?? [], attrId))
          .filter((attr) => !!attr.attribute);

        each(attributes, (ele) => {
          const attribute = ele.attribute;
          const attributeFields = vrEligibleFieldValue === attribute.id ? [MIN, MAX] : [''];
          each(attributeFields, (field) => {
            const name = `${agTemplate?.id}${FORM_SEPARATOR}${attribute?.id}${field}`;
            metadata.push({
              name,
              type: FormItemType.PICK_LIST,
              tableColDef: {
                cellRenderer: (params: ICellRendererParams) =>
                  selectCellRenderer({
                    field: name,
                    params,
                    options: ele.attributeValues,
                    optionsKeyField: 'id',
                    optionsNameField: 'name'
                  })
              }
            });
          });
        });
      });
    }
    // NON ATTRIBUTE_OBJ
    else {
      each(dimension.dimensionFields, (field) => {
        if (vrEligibleFieldValue === field || model.toLowerCase() === ProductModelType.Consumption.toLowerCase()) {
          each([MIN, MAX], (minMax) => {
            metadata.push({
              name: field + minMax,
              type: FormItemType.TEXT,
              label: startCase(field) + ' ' + minMax,
              tableColDef: {
                cellRenderer: (params: ICellRendererParams) => inputCellRenderer({ field: field + minMax, params })
              }
            });
          });
        } else if (
          ![
            MATRIX_ENTRY_ADJ_TYPE_KEY,
            MATRIX_ENTRY_APPLIED_ON_KEY,
            MATRIX_ENTRY_ADJ_VALUE_KEY,
            MATRIX_ENTRY_IS_ACTIVE_KEY
          ].includes(field) &&
          !metadata.some((item) => item.name === field)
        ) {
          metadata.push({
            name: field,
            type: FormItemType.TEXT,
            label: camelCaseToTitleChange(field),
            tableColDef: {
              cellRenderer: (params: ICellRendererParams) => inputCellRenderer({ field, params })
            }
          });
        }
      });
    }
  });
  metadata.push({
    name: 'priceUOM',
    type: FormItemType.PICK_LIST,
    label: 'UOM',
    tableColDef: {
      cellRenderer: (params: ICellRendererParams) =>
        selectCellRenderer({ field: 'priceUOM', options: priceUoMOptions, params })
    }
  });

  // DEFAULT FIELDS
  if (model?.toLowerCase() === ProductModelType.Consumption.toLowerCase()) {
    metadata.push({
      name: 'price',
      type: FormItemType.NUMBER,
      tableColDef: { cellRenderer: (params: ICellRendererParams) => inputCellRenderer({ field: 'price', params }) }
    });
  } else {
    metadata.push(
      {
        name: MATRIX_ENTRY_ADJ_TYPE_KEY,
        type: FormItemType.PICK_LIST,
        label: MATRIX_ENTRY_ADJ_TYPE,
        tableColDef: {
          cellRenderer: (params: ICellRendererParams) =>
            selectCellRenderer({
              field: MATRIX_ENTRY_ADJ_TYPE_KEY,
              options: adjTypeOptions,
              params,
              optionsKeyField: 'selectValue',
              optionsNameField: 'displayName'
            })
        }
      },
      {
        name: MATRIX_ENTRY_ADJ_VALUE_KEY,
        type: FormItemType.NUMBER,
        label: MATRIX_ENTRY_ADJ_VALUE,
        tableColDef: {
          cellRenderer: (params: ICellRendererParams) =>
            inputCellRenderer({ field: MATRIX_ENTRY_ADJ_VALUE_KEY, params })
        }
      }
    );
  }
  if (model.toLowerCase() !== ProductModelType.Consumption.toLowerCase()) {
    metadata.push({
      name: MATRIX_ENTRY_APPLIED_ON_KEY,
      type: FormItemType.PICK_LIST,
      label: MATRIX_ENTRY_APPLIED_ON,
      tableColDef: {
        cellRenderer: (params: ICellRendererParams) =>
          selectCellRenderer({
            field: MATRIX_ENTRY_APPLIED_ON_KEY,
            options: filter(appliedOnOptions, (option) => ['basePrice'].includes(option.selectValue)),
            params,
            optionsKeyField: 'selectValue',
            optionsNameField: 'displayName'
          })
      }
    });
  }

  console.log({ metadata });
  return metadata;
};

export const getDimensionIdKeyMap = (dimensions: IPriceDimension[]) => {
  const map = new Map();
  each(dimensions, (dim) => {
    each(dim?.dimensionFields, (field) => {
      map.set(field, dim.id);
    });
  });
  return map;
};

type MapEntriesForPayloadParams = {
  entry: any;
  dimensions: IPriceDimension[];
  allAttrGrps: IAttributeGroup[];
  allAttrValues: IAttributeValue[];
  vrEligibleFieldType: string;
};

export const mapEntriesForPayload = ({
  entry,
  allAttrGrps,
  dimensions,
  allAttrValues,
  vrEligibleFieldType
}: MapEntriesForPayloadParams) => {
  let entries: any[] = [];
  let agMatrixEntries: any[] = [];

  const dimensionIdKeyMap = getDimensionIdKeyMap(dimensions);
  // console.log('hasAttrDim ', dimensionIdKeyMap);

  const ignoreArray = [
    MATRIX_ENTRY_ADJ_TYPE_KEY,
    MATRIX_ENTRY_ADJ_VALUE_KEY,
    MATRIX_ENTRY_APPLIED_ON_KEY,
    MATRIX_ENTRY_IS_ACTIVE_KEY,
    'id',
    'action',
    'priceUOM',
    'name'
  ];

  const allRowKeys = keys(entry);
  console.log({ entry, allRowKeys });
  // console.log("allRowKeys:: ", allRowKeys);
  // console.log("ignoreArray:: ", ignoreArray);

  let priceUOM = entry.priceUOM;
  // priceUOM = { [actualKey]: entry.priceUOM };

  each(allRowKeys, (eachKey) => {
    if (ignoreArray.indexOf(eachKey) === -1) {
      if (eachKey?.includes(FORM_SEPARATOR)) {
        const [attrGrpId, attrId] = eachKey.split(FORM_SEPARATOR);
        const attributeGroup = find(allAttrGrps, (eachAG) => eachAG.id === attrGrpId);
        const attribute = find(attributeGroup?.attributes, (eachAttr) => eachAttr.id === attrId);

        const attributeValueId = entry[eachKey];
        const attributeValueName = find(allAttrValues, (eachAttrVal) => eachAttrVal.id === attributeValueId)?.name;

        if (attribute) {
          agMatrixEntries.push({
            attributeGroupId: attrGrpId,
            attributeGroupName: attributeGroup?.name,
            attributeId: attrId,
            attributeName: attribute?.name,
            attributeValueId,
            attributeValueName,
            attributeMaxValue: entry[`${attrGrpId}${FORM_SEPARATOR}${attrId}${MAX}`],
            attributeMinValue: entry[`${attrGrpId}${FORM_SEPARATOR}${attrId}${MIN}`],
            priceUOM
          });
        }
      }
    }
    if (!eachKey.includes(FORM_SEPARATOR) && ignoreArray.indexOf(eachKey) === -1) {
      const defaultObj = {
        dimensionId: dimensionIdKeyMap?.get(eachKey) ?? null,
        dimensionKey: eachKey,
        dimensionValue: entry[eachKey]
      };
      // console.log("defaultObj:: ", defaultObj);

      const hasMinMax = includes(eachKey, MAX) || includes(eachKey, MIN);
      const actualKey = hasMinMax ? eachKey?.substring(0, eachKey?.length - 3) : eachKey;
      // console.log("actualKey:: ", actualKey);
      // console.log("hasMinMax:: ", hasMinMax);

      if (hasMinMax && vrEligibleFieldType === 'Dimension') {
        const keyIndex = findIndex(entries, (entry) => entry?.dimensionKey === actualKey);

        if (keyIndex === -1) {
          entries.push({
            ...defaultObj,
            dimensionId: dimensionIdKeyMap?.get(actualKey) ?? null,
            dimensionKey: actualKey,
            dimensionMaxValue: entry[`${actualKey}${MAX}`],
            dimensionMinValue: entry[`${actualKey}${MIN}`],
            dimensionValue: null
          });
        } else {
          const copy = [...entries];
          copy[keyIndex] = {
            ...copy[keyIndex],
            dimensionMaxValue: entry[`${actualKey}${MAX}`],
            dimensionMinValue: entry[`${actualKey}${MIN}`]
          };
          entries = [...copy];
        }
      } else {
        entries.push(defaultObj);
      }
    }
  });
  return { agMatrixEntries, entries, priceUOM };
};
