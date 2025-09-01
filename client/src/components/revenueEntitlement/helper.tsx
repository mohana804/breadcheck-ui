import { DeleteOutlined } from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { Flex } from 'antd';
import { each, filter, find, keys } from 'lodash';

import { FORM_SEPARATOR, MAX, MIN } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { ISelectionOptions } from '@/types/metabench/metabench';
import { IMetadataV2 } from '@/types/metadata';
import { IAttribute, IAttributeValue, IPriceDimension, ProductModelType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IUnitOfMeasure } from '@/types/setup/uom';

import { inputCellRenderer } from '../common/table/inputCellRenderer';
import { selectCellRenderer } from '../common/table/selectCellRenderer';
import { Button } from '../common2';
import { FormItemType } from '../common2/form/type/form.type';
import {
  MATRIX_ENTRY_ADJ_TYPE,
  MATRIX_ENTRY_ADJ_TYPE_KEY,
  MATRIX_ENTRY_ADJ_VALUE,
  MATRIX_ENTRY_ADJ_VALUE_KEY,
  MATRIX_ENTRY_APPLIED_ON,
  MATRIX_ENTRY_APPLIED_ON_KEY,
  MATRIX_ENTRY_IS_ACTIVE_KEY
} from '../setup/product/stepper/helper';
import { getAttributeValuesById } from '../setup/productv2/matrix/dimension/helper';

type MapMatrixEntryMetadataParams = {
  model: string;
  attributes: IAttribute[];
  dimensionType: string;
  priceUoMOptions: IUnitOfMeasure[];
  attributeValues: IAttributeValue[];
  selectionOptions: ISelectionOptions;
  onDelete: (data: any) => void; // eslint-disable-line
};
export const mapCreateAgentMatrixEntryMetadata = ({
  model,
  attributes,
  dimensionType,
  priceUoMOptions,
  attributeValues,
  selectionOptions,
  onDelete
}: MapMatrixEntryMetadataParams) => {
  const adjTypeOptions = selectionOptions?.[SelectionNames.Matrix.adjustment_type] || [];
  const appliedOnOptions = selectionOptions?.[SelectionNames.Matrix.applied_on] || [];
  const metadata: IMetadataV2[] = [];

  if (dimensionType === 'range') {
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

  // DIMENSION FIELDS
  const attributesWithValues = attributes.map((attr) => getAttributeValuesById(attributeValues ?? [], attr.id));

  each(attributesWithValues, (ele) => {
    const attribute = ele.attribute;
    const name = `${attribute.id}${FORM_SEPARATOR}`;
    metadata.push({
      name,
      label: `${attribute.name}`,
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

  metadata.push({
    name: 'delete',
    label: '',
    type: FormItemType.EMPTY,
    tableColDef: {
      flex: 1,
      cellRenderer: (params: ICellRendererParams) => (
        <Flex className="w-full justify-end">
          <Button
            size="small"
            type="primary"
            icon={<DeleteOutlined />}
            onClick={() => onDelete(params.data)}
            className="size-[24px]"
          />
        </Flex>
      )
    }
  });

  return metadata;
};

type MapPricingModelEntriesForPayloadParams = {
  entry: any;
  attrGrp: IGroupTemplate;
  dimension: IPriceDimension;
  attributes: IAttribute[];
  attrValues: IAttributeValue[];
};

export const mapPricingModelEntriesForPayload = ({
  entry,
  attrGrp,
  dimension,
  attributes,
  attrValues
}: MapPricingModelEntriesForPayloadParams) => {
  let entries: any[] = [];
  let agMatrixEntries: any[] = [];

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

  console.log({ allRowKeys });

  let priceUOM = entry.priceUOM;
  // priceUOM = { [actualKey]: entry.priceUOM };

  each(allRowKeys, (eachKey) => {
    if (ignoreArray.indexOf(eachKey) === -1) {
      console.log({ eachKey });
      if (eachKey?.includes(FORM_SEPARATOR)) {
        const [attrId] = eachKey.split(FORM_SEPARATOR);
        const attribute = find(attributes, { id: attrId });

        const attributeValueId = entry[eachKey];
        const attributeValueName = find(attrValues, { id: attributeValueId })?.name;

        if (attribute) {
          agMatrixEntries.push({
            attributeGroupId: attrGrp.id,
            attributeGroupName: attrGrp.name,
            attributeId: attrId,
            attributeName: attribute?.name,
            attributeValueId,
            attributeValueName,
            attributeMaxValue: entry[`${attrId}${MAX}`],
            attributeMinValue: entry[`${attrId}${MIN}`],
            priceUOM
          });
        }
      }
    }
    if (!eachKey.includes(FORM_SEPARATOR) && ignoreArray.indexOf(eachKey) === -1) {
      const defaultObj = {
        dimensionId: dimension.id,
        dimensionKey: eachKey,
        dimensionValue: entry[eachKey]
      };
      // console.log("defaultObj:: ", defaultObj);
      entries.push(defaultObj);
    }
  });
  return { agMatrixEntries, entries, priceUOM };
};
