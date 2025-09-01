import { DeleteOutlined } from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { each, filter, find, findIndex, includes, keys } from 'lodash';
import { v4 as uuidV4 } from 'uuid';

import { inputCellRenderer } from '@/components/common/table/inputCellRenderer';
import { selectCellRenderer } from '@/components/common/table/selectCellRenderer';
import Button from '@/components/custom/Button';
import {
  ATTRIBUTE_OBJ,
  DIMENSION,
  FORM_SEPARATOR,
  FieldDataTypes,
  MAX,
  MIN,
  MatrixConstants,
  VR_ELIGIBLE_FIELD,
  VR_ELIGIBLE_FIELD_TYPE
} from '@/constants/app';
import { EntityNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';
import {
  IAttribute,
  IAttributeGroup,
  IAttributeValue,
  IPriceDimension,
  IProduct,
  ProductModelType
} from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IUnitOfMeasure } from '@/types/setup/uom';
import { camelCaseToTitleChange } from '@/utils/commonUtils';

export const MATRIX_ENTRY_IS_ACTIVE_KEY = 'isActive';
export const MATRIX_ENTRY_APPLIED_ON_KEY = 'appliedOn';
export const MATRIX_ENTRY_ADJ_TYPE_KEY = 'adjustmentType';
export const MATRIX_ENTRY_ADJ_VALUE_KEY = 'adjustmentValue';

export const MATRIX_ENTRY_IS_ACTIVE = 'Active';
export const MATRIX_ENTRY_APPLIED_ON = 'Applied On';
export const MATRIX_ENTRY_ADJ_METHOD = 'Adjustment Method';
export const MATRIX_ENTRY_ADJ_TYPE = 'Adjustment Type';
export const MATRIX_ENTRY_ADJ_VALUE = 'Adjustment Value';

export const mapAttributeGroupsGridData = (attrGrps: IAttributeGroup[]) => {
  const attrItems: { itemId: string; itemName: string; parent?: boolean; tree: string[] }[] = [];
  each(attrGrps, (eachAttrGrp) => {
    //if (eachAttrGrp?.attributes) {
    attrItems.push(
      {
        itemId: eachAttrGrp?.id,
        itemName: eachAttrGrp?.name,
        parent: true,
        tree: [eachAttrGrp?.id]
      }
      // ...eachAttrGrp?.attributes?.map((attribute) => {
      //   return {
      //     itemId: `${eachAttrGrp?.id}_${attribute.id}`,
      //     itemName: attribute.name,
      //     tree: [eachAttrGrp?.id, attribute.id]
      //   };
      // })
    );
    //}
  });
  return attrItems;
};

export const mapProductsGridData = (attrGrps: IProduct[]) => {
  const attrItems: any[] = [];
  each(attrGrps, (eachAttrGrp) => {
    attrItems.push({
      ...eachAttrGrp,
      parent: true,
      tree: [eachAttrGrp?.id]
    });
  });
  return attrItems;
};

export const mapQuoteStatusGridData = (items: any[]) => {
  const newItems: any[] = [];
  const parentMap = new Map();

  each(items, (eachItem) => {
    const { name, status } = eachItem;

    if (name !== undefined && name !== undefined && name !== status) {
      const parentId = uuidV4();
      const parentItem = {
        id: parentId,
        name: name,
        displayName: name,
        parent: true,
        tree: [parentId]
      };
      newItems.push(parentItem);
      parentMap.set(name, parentId);
    }
  });

  each(items, (eachItem) => {
    const { id, name, displayName, status } = eachItem;

    const parentId = parentMap.get(name);
    const tree = parentId ? [parentId, id] : [id];

    newItems.push({
      ...eachItem,
      displayName: parentId ? status : displayName || name,
      parent: true,
      tree
    });
  });

  return newItems;
};

export const mapFieldsAcrossAllDimensions = ({
  dimensions,
  allAttributes
}: {
  dimensions: IPriceDimension[];
  allAttributes: IAttribute[];
}) => {
  const fields: any[] = [];
  each(dimensions, (eachDim) => {
    each(eachDim.dimensionFields ?? [], (field) => {
      fields.push({ key: field, type: EntityNames.Setup.dimension, value: field });
    });

    each(eachDim.attributeGroupDimensions ?? [], (agDimension) => {
      const attributes = agDimension.attributeIds.map((attrId) => find(allAttributes, (attr) => attr.id === attrId));
      const numberAttrFields = filter(attributes, (eachAttr) => {
        return (
          eachAttr?.attributeType === 'number' ||
          (eachAttr?.attributeType === 'picklist' && eachAttr?.attributeValueType === 'number')
        );
      });
      // console.log("numberAttrFields:: ", numberAttrFields);
      // const mappedNumberAttrFields = numberAttrFields.map(i => {
      each(numberAttrFields ?? [], (eachAttr) => {
        fields.push({ key: eachAttr?.id, type: EntityNames.Setup.attribute, value: eachAttr?.name });
      });
    });
  });
  return fields;
};

export const dimensionTypeOptions = [
  { key: MatrixConstants.dimension.discrete, value: 'Discrete' },
  { key: MatrixConstants.dimension.price, value: 'Price' },
  { key: MatrixConstants.dimension.range, value: 'Range' },
  { key: MatrixConstants.dimension.volume, value: 'Volume' },
  { key: MatrixConstants.dimension.discreteRange, value: 'Discrete + Range' },
  { key: MatrixConstants.dimension.discreteVolume, value: 'Discrete + Volume' }
];
export const mapDimensionTypeOptions = (dimensionType: string) =>
  find(dimensionTypeOptions, (each) => each.key === dimensionType)?.value || '-';

const getAttributeValuesById = (allAttributeValues: IAttributeValue[], attrId: string) => {
  const attributeValues = filter(allAttributeValues, (item) => item.attribute.id === attrId);
  return {
    attribute: attributeValues[0]?.attribute,
    attributeValues
  };
};

export const checkForExistingMetadata = (name: string, metadatas: IMetadata[]) => {
  return metadatas.find((item) => item.name === name);
};

const getPriceUOM = (options: any[], readOnly: boolean, span: number): IMetadata => ({
  cellClass: 'cell',
  name: 'priceUOM',
  type: FieldDataTypes.picklist,
  options: options,
  optionsKeyField: 'id',
  optionsNameField: 'name',
  hide: false,
  isEditable: true,
  isViewable: true,
  label: 'UOM',
  minWidth: 170,
  cellRenderer: readOnly
    ? undefined
    : (params: ICellRendererParams) =>
        selectCellRenderer({
          field: 'priceUOM',
          options: options,
          params
        }),
  span: span
});

const getAttributeMetadata = ({
  readOnly,
  label,
  name,
  options,
  type
}: {
  readOnly: boolean;
  label: string;
  name: string;
  options: any[];
  type: string;
}): IMetadata => ({
  name,
  options,
  type: type ?? FieldDataTypes.inputNumber,
  label,
  optionsKeyField: 'id',
  optionsNameField: 'name',
  isEditable: true,
  isViewable: true,
  minWidth: 200,
  span: 12,
  cellRenderer: readOnly
    ? undefined
    : (params: ICellRendererParams) =>
        selectCellRenderer({
          field: name,
          options,
          params,
          optionsKeyField: 'id',
          optionsNameField: 'name'
        })
});

type MapMatrixEntryMetadataParams = {
  model: string;
  matrix: any;
  readOnly?: boolean;
  allAttrGrps?: IGroupTemplate[];
  selectionMap?: any;
  associatedDims?: IPriceDimension[];
  priceUoMOptions?: IUnitOfMeasure[];
  allAttributeValues?: any[];
  onDelete?: (id: string) => void; // eslint-disable-line no-unused-vars
};
export const mapMatrixEntryMetadata = ({
  model,
  matrix,
  readOnly,
  onDelete,
  allAttrGrps,
  selectionMap,
  associatedDims,
  priceUoMOptions,
  allAttributeValues
}: MapMatrixEntryMetadataParams) => {
  const appliedOnOptions = selectionMap?.[SelectionNames.Matrix.applied_on] || [];
  const adjTypeOptions = selectionMap?.[SelectionNames.Matrix.adjustment_type] || [];

  const metadata: IMetadata[] = [];

  // DIMENSION FIELDS
  each(associatedDims, (dimension) => {
    // ATTRIBUTE_OBJ
    if (dimension.dimensionObject === ATTRIBUTE_OBJ) {
      if (model.toLowerCase() === ProductModelType.Consumption.toLowerCase()) {
        each([MIN, MAX], (minMax) => {
          metadata.push({
            name: minMax,
            type: FieldDataTypes.input,
            label: minMax,
            isEditable: true,
            isViewable: true,
            minWidth: 150,
            span: 12,
            cellRenderer: readOnly
              ? undefined
              : (params: ICellRendererParams) => inputCellRenderer({ field: minMax, params })
          });
        });
      }
      each(dimension.attributeGroupDimensions, (agDimension) => {
        const agTemplate = find(allAttrGrps, (each) => each.id === agDimension.groupTemplateId);
        const attributes = agDimension.attributeIds
          .map((attrId) => getAttributeValuesById(allAttributeValues ?? [], attrId))
          .filter((attr) => !!attr.attribute);

        each(attributes, (ele) => {
          const attribute = ele.attribute;
          const attributeFields = matrix[VR_ELIGIBLE_FIELD] === attribute.id ? [MIN, MAX] : [''];
          each(attributeFields, (field) => {
            metadata.push(
              getAttributeMetadata({
                readOnly: readOnly ?? false,
                label: `${agTemplate?.name} (${attribute?.name}) ${field}`,
                name: `${agTemplate?.id}${FORM_SEPARATOR}${attribute?.id}${field}`,
                options: ele.attributeValues,
                type: attribute.attributeType
              })
            );
          });
        });
      });
    }
    // NON ATTRIBUTE_OBJ
    else {
      each(dimension.dimensionFields, (field) => {
        if (matrix[VR_ELIGIBLE_FIELD] === field || model.toLowerCase() === ProductModelType.Consumption.toLowerCase()) {
          each([MIN, MAX], (minMax) => {
            metadata.push({
              name: field + minMax,
              type: FieldDataTypes.input,
              label: camelCaseToTitleChange(field) + ' ' + minMax,
              isEditable: true,
              isViewable: true,
              minWidth: 150,
              span: 12,
              cellRenderer: readOnly
                ? undefined
                : (params: ICellRendererParams) => inputCellRenderer({ field: field + minMax, params })
            });
          });
        } else if (
          ![
            MATRIX_ENTRY_ADJ_TYPE_KEY,
            MATRIX_ENTRY_APPLIED_ON_KEY,
            MATRIX_ENTRY_ADJ_VALUE_KEY,
            MATRIX_ENTRY_IS_ACTIVE_KEY
          ].includes(field) &&
          !checkForExistingMetadata(field, metadata)
        ) {
          metadata.push({
            name: field,
            type: FieldDataTypes.input,
            label: camelCaseToTitleChange(field),
            minWidth: 150,
            isEditable: true,
            isViewable: true,
            cellRenderer: readOnly ? undefined : (params: ICellRendererParams) => inputCellRenderer({ field, params }),
            span: 12
          });
        }
      });
    }
  });
  metadata.push(getPriceUOM(priceUoMOptions ?? [], readOnly ?? false, 12));

  // DEFAULT FIELDS
  if (model?.toLowerCase() === ProductModelType.Consumption.toLowerCase()) {
    metadata.push({
      name: 'price',
      type: FieldDataTypes.inputNumber,
      label: 'Price',
      isEditable: true,
      isViewable: true,
      minWidth: 150,
      cellRenderer: readOnly
        ? undefined
        : (params: ICellRendererParams) => inputCellRenderer({ field: 'price', params }),
      span: 12
    });
  } else {
    metadata.push(
      {
        name: MATRIX_ENTRY_ADJ_TYPE_KEY,
        type: FieldDataTypes.picklist,
        label: MATRIX_ENTRY_ADJ_TYPE,
        minWidth: 150,
        cellRenderer: readOnly
          ? undefined
          : (params: ICellRendererParams) =>
              selectCellRenderer({
                field: MATRIX_ENTRY_ADJ_TYPE_KEY,
                options: adjTypeOptions,
                params,
                optionsKeyField: 'selectValue',
                optionsNameField: 'displayName'
              }),
        isEditable: true,
        isViewable: true,
        span: 12
      },
      {
        name: MATRIX_ENTRY_ADJ_VALUE_KEY,
        type: FieldDataTypes.inputNumber,
        label: MATRIX_ENTRY_ADJ_VALUE,
        minWidth: 150,
        cellRenderer: readOnly
          ? undefined
          : (params: ICellRendererParams) => inputCellRenderer({ field: MATRIX_ENTRY_ADJ_VALUE_KEY, params }),
        isEditable: true,
        isViewable: true,
        span: 12
      }
    );
  }
  if (model.toLowerCase() !== ProductModelType.Consumption.toLowerCase()) {
    metadata.push({
      name: MATRIX_ENTRY_APPLIED_ON_KEY,
      type: FieldDataTypes.picklist,
      label: MATRIX_ENTRY_APPLIED_ON,
      minWidth: 150,
      cellRenderer: readOnly
        ? undefined
        : (params: ICellRendererParams) =>
            selectCellRenderer({
              field: MATRIX_ENTRY_APPLIED_ON_KEY,
              options: filter(appliedOnOptions, (option) => ['basePrice'].includes(option.selectValue)),
              params,
              optionsKeyField: 'selectValue',
              optionsNameField: 'displayName'
            }),
      isEditable: true,
      isViewable: true,
      span: 12
    });
  }
  // DELETE for table view
  if (!readOnly) {
    metadata.push({
      cellClass: 'flex justify-end',
      name: 'action',
      label: '',
      isEditable: false,
      isViewable: true,
      width: 70,
      cellRenderer: (params: ICellRendererParams) => {
        return <Button type="text" icon={<DeleteOutlined />} onClick={() => onDelete?.(params.data.id)} />;
      }
    });
  }
  // console.log({metadata});
  return metadata;
};

export const getDimensionIdKeyMap = (matrix: any) => {
  const map = new Map();
  each(matrix?.dimensions, (dim) => {
    each(dim?.dimensionFields, (field) => {
      map.set(field, dim?.dimensionId);
    });
  });
  return map;
};

export const mapEntriesForPayload = ({
  allAttrGrps,
  allAttrValues,
  matrix,
  entry
}: {
  allAttrGrps: any[];
  allAttrValues: IAttributeValue[];
  matrix: any;
  entry: any;
}) => {
  let entries: any[] = [];
  let agMatrixEntries: any[] = [];

  const dimensionIdKeyMap = getDimensionIdKeyMap(matrix);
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

      if (hasMinMax && matrix?.[VR_ELIGIBLE_FIELD_TYPE] === DIMENSION) {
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

export const mapEntriesRowData = ({ allRateMatrixEntries, volRangeField, allUOMs, isEdit = false }: any) => {
  // console.log('volRangeField ', volRangeField, allRateMatrixEntries);
  const rowData: any[] = [];
  each(allRateMatrixEntries, (eachMatrixEntry, idx) => {
    const rowItemEntry: any = {};
    each(eachMatrixEntry?.agMatrixEntries, (eachAttrGrpEntry) => {
      // VR_ELIGIBLE_FIELD field check
      if (eachAttrGrpEntry?.attributeId === volRangeField) {
        const prefix = `${eachAttrGrpEntry?.attributeGroupId}${FORM_SEPARATOR}${eachAttrGrpEntry?.attributeId}`;
        const maxColumnKey = `${prefix}Max`;
        if (eachAttrGrpEntry?.attributeMaxValue !== undefined) {
          rowItemEntry[maxColumnKey] = eachAttrGrpEntry?.attributeMaxValue;
        }
        const minColumnKey = `${prefix}Min`;
        if (eachAttrGrpEntry?.attributeMinValue !== undefined) {
          rowItemEntry[minColumnKey] = eachAttrGrpEntry?.attributeMinValue;
        }
      } else {
        const key = `${eachAttrGrpEntry?.attributeGroupId}${FORM_SEPARATOR}${eachAttrGrpEntry?.attributeId}`;
        rowItemEntry[key] = eachAttrGrpEntry?.attributeValueId;
      }
    });
    each(eachMatrixEntry?.entries, (eachEntry) => {
      // VR_ELIGIBLE_FIELD field check
      if (eachEntry?.dimensionKey === volRangeField) {
        const maxColumnKey = `${eachEntry?.dimensionKey}Max`;
        if (eachEntry?.dimensionMaxValue !== undefined) {
          rowItemEntry[maxColumnKey] = eachEntry?.dimensionMaxValue;
        }
        const minColumnKey = `${eachEntry?.dimensionKey}Min`;
        if (eachEntry?.dimensionMinValue !== undefined) {
          rowItemEntry[minColumnKey] = eachEntry?.dimensionMinValue;
        }
      } else {
        rowItemEntry[eachEntry?.dimensionKey] = eachEntry?.dimensionValue;
      }
    });

    rowItemEntry.id = eachMatrixEntry?.id;
    rowItemEntry.adjustmentType = eachMatrixEntry.adjustmentType;
    rowItemEntry.adjustmentValue = eachMatrixEntry?.adjustmentValue;
    rowItemEntry.priceUOM = eachMatrixEntry?.priceUOM;
    rowItemEntry.price = eachMatrixEntry?.price;

    rowItemEntry.appliedOn = eachMatrixEntry?.appliedOn;
    rowItemEntry.isActive = eachMatrixEntry?.isActive;
    if (!isEdit) {
      rowItemEntry.priceUOM = find(allUOMs, (eachUOM) => eachUOM?.id === eachMatrixEntry?.priceUOM)?.name;
    }
    rowData.push({ name: `Entry ${idx + 1}`, ...rowItemEntry });
  });
  // console.log('rowData:: ', rowData);
  return rowData;
};

export const checkForExistingColumnName = (name: string, colData: any) => {
  return colData.find((item: any) => item.field === name);
};

const renderEntryField = (record: any, key: any) => {
  return <div>{record?.data[key] || '-'}</div>;
};

export const mapReadOnlyMatrixEntryColumns = (matrix: any) => {
  const columns: any[] = [];

  each(matrix?.dimensions, (eachDim) => {
    each(eachDim?.dimensionFields, (eachDimField) => {
      // VR_ELIGIBLE_FIELD field check
      if (matrix?.[VR_ELIGIBLE_FIELD] === eachDimField) {
        // MIN
        columns.push({
          key: eachDimField + MIN,
          name: camelCaseToTitleChange(eachDimField) + ' ' + MIN
        });
        // MAX
        columns.push({
          key: eachDimField + MAX,
          name: camelCaseToTitleChange(eachDimField) + ' ' + MAX
        });
      } else if (
        [MATRIX_ENTRY_ADJ_TYPE_KEY, MATRIX_ENTRY_APPLIED_ON_KEY, MATRIX_ENTRY_ADJ_VALUE_KEY].indexOf(eachDimField) ===
          -1 &&
        !checkForExistingColumnName(eachDimField, columns)
      ) {
        columns.push({
          key: eachDimField,
          name: camelCaseToTitleChange(eachDimField)
        });
      }
    });
    each(eachDim?.attributeGroupDimensions, (eachAGDim) => {
      // VR_ELIGIBLE_FIELD field check
      const foundAttr = find(eachAGDim?.attributes, (eachAttr) => eachAttr?.id === matrix?.[VR_ELIGIBLE_FIELD]);
      if (foundAttr) {
        // MIN
        columns.push({
          key: foundAttr?.id + MIN,
          name: foundAttr?.name + ' ' + MIN
        });
        // MAX
        columns.push({
          key: foundAttr?.id + MAX,
          name: foundAttr?.name + ' ' + MAX
        });
      } else {
        each(eachAGDim?.attributes, (eachAttr) => {
          columns.push({
            key: `${eachAGDim?.id}${FORM_SEPARATOR}${eachAttr?.id}`,
            name: `${eachAttr?.name} (${eachAGDim?.name})`
          });
        });
      }
    });
  });

  columns.push({ key: MATRIX_ENTRY_APPLIED_ON_KEY, name: MATRIX_ENTRY_APPLIED_ON });
  columns.push({ key: MATRIX_ENTRY_ADJ_VALUE_KEY, name: MATRIX_ENTRY_ADJ_VALUE });
  columns.push({ key: MATRIX_ENTRY_ADJ_TYPE_KEY, name: MATRIX_ENTRY_ADJ_TYPE });
  // console.log("columns:: ", columns);

  const entryColumns: any[] = [];
  each(columns, (column) => {
    entryColumns.push({
      cellRenderer: (record: any) => {
        return renderEntryField(record, column?.key);
      },
      field: column?.key,
      headerName: column?.name,
      key: column?.key,
      tooltipField: column?.key
    });
  });
  // console.log("entryColumns:: ", entryColumns);
  return entryColumns;
};
