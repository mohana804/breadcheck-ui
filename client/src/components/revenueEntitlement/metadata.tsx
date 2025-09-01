import { ICellRendererParams } from 'ag-grid-community';
import { Checkbox, Flex, Tag } from 'antd';
import { startCase } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';
import { IAccount } from '@/types/crm/account';
import { IUnitOfMeasure } from '@/types/setup/uom';

export const getUsageCollectorsMetadata = ({
  accounts,
  uoms,
  isValid
}: {
  accounts?: IAccount[];
  uoms?: IUnitOfMeasure[];
  isValid?: boolean;
}) => {
  const cols: IMetadata[] = [
    {
      name: 'accountNumber',
      type: FieldDataTypes.picklist,
      label: 'Account',
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      options: accounts,
      optionsKeyField: 'accountNumber',
      optionsNameField: 'name',
      span: isValid ? 12 : 24
    },
    {
      name: 'scopeNumber',
      type: FieldDataTypes.input,
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      span: isValid ? 12 : 24,
      tagColor: 'blue'
    },
    {
      name: 'timestamp',
      type: FieldDataTypes.date,
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      span: isValid ? 12 : 24,
      tagColor: 'green'
    },
    ...(isValid
      ? [
          {
            name: 'uomCode',
            type: FieldDataTypes.picklist,
            label: 'UoM',
            isEditable: true,
            isViewable: true,
            rules: [{ required: false }],
            options: uoms,
            optionsKeyField: 'measureUoM',
            optionsNameField: 'name',
            span: 12
          },
          {
            name: 'rawUsage',
            type: FieldDataTypes.inputNumber,
            isEditable: true,
            isViewable: true,
            rules: [{ required: false }],
            span: 12
          }
        ]
      : []),
    {
      name: 'productCode',
      type: FieldDataTypes.input,
      label: 'Product Code',
      isEditable: false,
      isViewable: true,
      span: isValid ? 12 : 24,
      tagColor: 'volcano'
    },
    {
      cellRenderer: (params: ICellRendererParams) => <Tag color="purple">{startCase(params.value)}</Tag>,
      name: 'status',
      type: FieldDataTypes.input,
      label: 'Status',
      isEditable: false,
      isViewable: true,
      span: isValid ? 12 : 24
    },
    {
      cellRenderer: (params: ICellRendererParams) => <Tag color="red">{startCase(params.value)}</Tag>,
      name: 'rawUsage',
      type: FieldDataTypes.inputNumber,
      isEditable: false,
      isViewable: true
    }
  ];
  return cols;
};

export const getMatrixMetadata = () => {
  const cols: IMetadata[] = [
    {
      name: 'attributeGroupName',
      type: FieldDataTypes.input,
      isEditable: false,
      isViewable: true
    },
    { name: 'attributeName', type: FieldDataTypes.input, isEditable: false, isViewable: true },
    { name: 'attributeValueName', type: FieldDataTypes.input, isEditable: false, isViewable: true }
  ];
  return cols;
};

export const getAggregatorsMetadata = (params?: { accounts: IAccount[]; uoms: IUnitOfMeasure[] }) => {
  const cols: IMetadata[] = [
    {
      name: 'accountNumber',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      options: params?.accounts,
      optionsKeyField: 'accountNumber',
      optionsNameField: 'name'
    },
    { name: 'contractNumber', type: FieldDataTypes.input, isEditable: true, isViewable: true },
    { name: 'productCode', type: FieldDataTypes.input, isEditable: true, isViewable: true },
    { name: 'totalRawUsage', type: FieldDataTypes.inputNumber, isEditable: true, isViewable: true },
    {
      name: 'uomCode',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      options: params?.uoms,
      optionsKeyField: 'name',
      optionsNameField: 'name'
    },
    { name: 'startDate', type: FieldDataTypes.date, isEditable: true, isViewable: true },
    { name: 'endDate', type: FieldDataTypes.date, isEditable: true, isViewable: true },
    {
      name: 'totalAmount',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true
    }
  ];
  return cols;
};

export const getMetadataAttributesMetadata = () => {
  const cols: IMetadata[] = [
    {
      name: 'attributeName1',
      label: 'Attribute 1',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      cellRenderer: (params: ICellRendererParams) => (
        <Flex gap={8}>
          <Checkbox checked={params.node.isSelected()} /> {params.value}
        </Flex>
      )
    },
    { name: 'attributeName2', label: 'Attribute 2', type: FieldDataTypes.input, isEditable: true, isViewable: true },
    { name: 'price', type: FieldDataTypes.inputNumber, isEditable: true, isViewable: true }
  ];

  return cols;
};

export const getDynamicColumns = (rows: any[] = [], keyword: string = 'attributeName'): IMetadata[] => {
  // Get all unique keys from all rows
  const allKeys = new Set<string>();
  rows.forEach((row) => {
    Object.keys(row).forEach((key) => allKeys.add(key));
  });

  const cols: IMetadata[] = [];

  // Find all columns that start with the keyword + number (e.g., attributeName1, attributeName2)
  const keywordColumns = Array.from(allKeys)
    .filter((key) => {
      const regex = new RegExp(`^${keyword}\\d+$`);
      return regex.test(key);
    })
    .sort((a, b) => {
      // Sort numerically: attributeName1, attributeName2, attributeName3, etc.
      const numA = parseInt(a.replace(keyword, '')) || 0;
      const numB = parseInt(b.replace(keyword, '')) || 0;
      return numA - numB;
    });

  // Add keyword columns (attributeName1, attributeName2, etc.)
  keywordColumns.forEach((columnName, index) => {
    const number = columnName.replace(keyword, '');
    const isFirstColumn = index === 0;

    cols.push({
      name: columnName,
      label: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} ${number}`,
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      // Only first column gets checkbox
      ...(isFirstColumn && {
        cellRenderer: (params: any) => (
          <Flex gap={8}>
            <Checkbox checked={params.node.isSelected()} /> {params.value}
          </Flex>
        )
      })
    });
  });

  // Add other columns (price, description, etc.)
  const otherColumns = Array.from(allKeys)
    .filter((key) => key !== 'id' && !key.match(new RegExp(`^${keyword}\\d+$`)))
    .sort();

  otherColumns.forEach((key) => {
    // Auto-detect if it's a number field
    const isNumberField =
      key.includes('price') || key.includes('cost') || key.includes('amount') || key.includes('fee');

    cols.push({
      name: key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      type: isNumberField ? FieldDataTypes.inputNumber : FieldDataTypes.input,
      isEditable: true,
      isViewable: true
    });
  });

  return cols;
};
