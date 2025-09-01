import { each, filter, find } from 'lodash';

import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { IGroupTemplate } from '@/types/setup/group';
import { formatCurrency } from '@/utils/currency';

import { getEmptyColumn, getFixedColumn, getIsActiveColumn, getKvTagsColumn, getTagsColumn } from '../common';

export const mapBundleOptionsTable = (allOptionGroups: IGroupTemplate[], groups: any[], parentProductId?: string) => {
  const results: any = [];
  each(groups, (group) => {
    // console.log({ group });
    // const totalOptionListPrice = round(
    //   reduce(
    //     allNestedOptions,
    //     (sum, option) => sum + (option.priceListItems[0]?.listPrice * option.priceListItems[0]?.defaultQuantity || 0),
    //     0
    //   ),
    //   2
    // );
    results.push({
      ...group,
      ...find(allOptionGroups, (og) => og.id == group.groupTemplateId),
      data: group,
      tree: [group.groupTemplateId]
    });

    each(group.options, (option) => {
      const matchingPLI = filter(option.priceListItems ?? [], (e) => e.parentProductId === parentProductId)?.[0];
      results.push({
        ...option,
        listPrice: matchingPLI?.listPrice,
        cost: matchingPLI?.cost,
        currencyIsoCode: matchingPLI?.currencyIsoCode,
        tree: [group.groupTemplateId, option.id]
      });
    });
  });
  // console.log({ results });

  return results;
};

export const getOptionGroupMetadata = ({ entityDef, tagOptions, kvKeyOptions, kvValuesOptions, fromProduct }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const getNameColumn = (nameLabelMap: Map<string, string | undefined>) => ({
    cellClass: 'name-cell',
    name: 'name',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    rules: [{ required: true }],
    isViewable: true,
    label: nameLabelMap?.get('name'),
    minWidth: 300,
    span: 12
  });

  const getListPriceColumn = () => ({
    cellClass: 'cell',
    cellRenderer: (params: any) => {
      if (params.data?.type == 'OptionGroup') {
        return '--';
      }
      return <Text level={2}>{formatCurrency(params.data?.listPrice || 0, params.data.currencyIsoCode)}</Text>;
    },
    name: 'listPrice',
    label: 'IRP',
    type: FieldDataTypes.inputNumber,
    isEditable: false,
    isViewable: fromProduct,
    span: 12
  });

  const getCostColumn = () => ({
    cellClass: 'cell',
    cellRenderer: (params: any) => {
      if (params.data?.type == 'OptionGroup') {
        return '--';
      }
      return <Text level={2}>{formatCurrency(params.data?.cost || 0, params.data.currencyIsoCode)}</Text>;
    },
    name: 'cost',
    type: FieldDataTypes.inputNumber,
    isEditable: false,
    isViewable: fromProduct,
    span: 12
  });

  const getMinOptionsColumn = ({ label }: { label: any }) => ({
    cellClass: 'cell',
    name: 'minOptions',
    type: FieldDataTypes.inputNumber,
    hide: true,
    isEditable: true,
    isViewable: true,
    label,
    span: 12
  });

  const getMaxOptionsColumn = ({ label }: { label: any }) => ({
    cellClass: 'cell',
    name: 'maxOptions',
    type: FieldDataTypes.inputNumber,
    hide: true,
    isEditable: true,
    isViewable: true,
    label,
    span: 12
  });

  const getMinTotalQuantityColumn = ({ label }: { label: any }) => ({
    cellClass: 'cell',
    name: 'minTotalQuantity',
    type: FieldDataTypes.inputNumber,
    hide: true,
    isEditable: true,
    isViewable: true,
    label,
    span: 12
  });

  const getMaxTotalQuantityColumn = ({ label }: { label: any }) => ({
    cellClass: 'cell',
    name: 'maxTotalQuantity',
    type: FieldDataTypes.inputNumber,
    hide: true,
    isEditable: true,
    isViewable: true,
    label,
    span: 12
  });

  const cols: IMetadata[] = [
    ...(fromProduct ? [] : [getNameColumn(nameLabelMap)]),
    getIsActiveColumn({ label: nameLabelMap?.get('isActive') }),
    getListPriceColumn(),
    getCostColumn(),
    getEmptyColumn({ span: 12 }),
    getMinOptionsColumn({ label: 'Min Options' }),
    getMaxOptionsColumn({ label: 'Max Options' }),
    getMinTotalQuantityColumn({ label: 'Min Total Quantity' }),
    getMaxTotalQuantityColumn({ label: 'Max Total Quantity' }),
    getFixedColumn({ isEditable: true, label: nameLabelMap?.get('fixed') }),
    getTagsColumn({ label: nameLabelMap?.get('tags'), tagOptions }),
    getKvTagsColumn({ kvValuesOptions, kvKeyOptions, label: nameLabelMap?.get('kvTags') || 'Kv Tags' })
  ];

  cols.push(getIsActiveColumn({ label: nameLabelMap?.get('isActive') }));
  return [...cols, ...commonColumns];
};

export const getOGAssociatedProdMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Product Type',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productCode',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Product Code',
      span: 12
    }
  ];
  return cols;
};
