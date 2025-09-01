import {
  BarChartOutlined,
  DeleteOutlined,
  EditOutlined,
  FallOutlined,
  FieldNumberOutlined,
  FieldTimeOutlined,
  InfoCircleOutlined,
  PercentageOutlined,
  RiseOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { Button, Flex, GlobalToken, Popover, Tag, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { camelCase, each, filter, find, includes, isArray, isEmpty, isNumber, map } from 'lodash';

import HeaderRenderer from '@/components/bag/HeaderRenderer';
import { getRampIcon } from '@/components/bag/helper';
// import NumbericEdit from '@/components/cpq/quote/NumbericEdit';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns } from '@/helpers/common/entity';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { IPriceListItem, IPriceRecipe, ProductType } from '@/types/setup';
import { IUnitOfMeasure } from '@/types/setup/uom';
import { IUnitOfMeasureConversion } from '@/types/setup/uomc';
import { isCustomerBundle, isFeatureX } from '@/utils/bagUtils';
import { formatCurrency } from '@/utils/currency';
import { convertDateToRender, getUtcTimestampInMS } from '@/utils/dateUtils';

import { priceRecipeNameCellRenderer } from './priceRecipe';
import { inputCellRenderer } from '../../table/inputCellRenderer';

/* eslint-disable no-unused-vars */
export const getProductBagMetadata = ({
  isUpsellBag,
  selectionMap,
  priceUoMOptions,
  allUoMCs,
  allPriceListItems,
  removeRow,
  onClickAdjustment,
  onClickCostComponent,
  onClickMatrix,
  setOpenRampModal,
  openCommittedUsageModal,
  onClickConfig,
  onOpenSimpleAdjustment,
  objectSettings
}: {
  isUpsellBag?: boolean;
  selectionMap: any;
  priceUoMOptions?: IUnitOfMeasure[];
  allUoMCs?: IUnitOfMeasureConversion[];
  allPriceListItems: IPriceListItem[];
  removeRow: (data: any) => any;
  onClickAdjustment: (data: any) => any;
  onClickCostComponent: (data: any) => any;
  onClickMatrix: (data: any) => any;
  setOpenRampModal?: any;
  openCommittedUsageModal?: any;
  onClickConfig: (data: ILineItem) => any;
  onOpenSimpleAdjustment: (data: ILineItem) => void;
  objectSettings?: any;
}) => {
  const adjustmentTypeOptions = selectionMap?.[SelectionNames.Setup.Pli.Subs.adjustment_type];
  const adjustmentActionSettings = objectSettings?.customFields;

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'lineType',
      type: FieldDataTypes.input,
      hide: true,
      minWidth: 150,
      isEditable: false,
      isViewable: true,
      label: 'lineType',
      groups: true,
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'currencyIsoCode',
      type: FieldDataTypes.input,
      minWidth: 150,
      isEditable: false,
      isViewable: true,
      label: 'Currency Code',
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'priceGroup',
      type: FieldDataTypes.tag,
      minWidth: 150,
      isEditable: false,
      isViewable: false,
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'adjustments',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Adjustments',
      span: 12,
      minWidth: 160,
      cellRenderer: (param: any) => {
        const lineItem: ILineItem = param.data;
        return (
          param.data && (
            <Flex className="h-full items-center">
              <Flex gap={8}>
                {
                  adjustmentActionSettings?.hasCostComponents && <Tooltip title="Cost components">
                    <Button
                      size="middle"
                      shape="circle"
                      type="text"
                      icon={<PercentageOutlined className="pt-[2px]" />}
                      style={{ background: 'orange' }}
                      className="size-[24px] text-white shadow-md"
                      onClick={() => onClickCostComponent(lineItem)}
                    />
                  </Tooltip>
                }
                {
                  adjustmentActionSettings?.hasWaterfall && <Tooltip title="Waterfall">
                    <Button
                      size="middle"
                      shape="circle"
                      type="text"
                      icon={<BarChartOutlined className="pt-[2px]" />}
                      style={{ background: 'rgba(73, 71, 224, 0.88)' }}
                      className="size-[24px] text-white shadow-md"
                      onClick={() => onClickAdjustment(param.data)}
                    />
                  </Tooltip>
                }
                {
                  adjustmentActionSettings?.hasAdjustments && <Tooltip title="Add Adjustment">
                    <Button
                      size="middle"
                      shape="circle"
                      type="text"
                      icon={<PercentageOutlined className="pt-[2px]" />}
                      style={{ background: 'rgba(44, 134, 44, 0.88)' }}
                      className="size-[24px] text-white shadow-md"
                      onClick={() => onOpenSimpleAdjustment(lineItem)}
                    />
                  </Tooltip>
                }
                {
                  adjustmentActionSettings?.hasMatrix && <Tooltip title="Edit Matrix">
                    <Button
                      size="middle"
                      shape="circle"
                      type="text"
                      icon={<EditOutlined size={8} className="pt-[2px]" />}
                      style={{ background: 'rgba(73, 71, 224, 0.88)' }}
                      className="text-white shadow-md"
                      onClick={() => onClickMatrix(param.data)}
                    />
                  </Tooltip>
                }
                {
                  adjustmentActionSettings?.hasConfigure && <Tooltip title="Configure">
                    <Button
                      size="middle"
                      type="text"
                      shape="circle"
                      icon={<SettingOutlined size={10} className="pt-[2px]" />}
                      style={{ background: 'rgba(49, 109, 119, 0.68)' }}
                      className="text-white shadow-md"
                      onClick={() => onClickConfig(lineItem)}
                    />
                  </Tooltip>
                }
              </Flex>
            </Flex>
          )
        );
      }
    },
    {
      name: 'quantity',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Quantity',
      span: 12,
      cellClass: 'pl-2',
      minWidth: 100,
      cellRenderer: (params: ICellRendererParams) => {
        const isDisabled = includes(
          [
            ProductType.AgentAction?.toLowerCase(),
            ProductType.CustomerBundleOption?.toLowerCase(),
            ProductType.Feature?.toLowerCase()
          ],
          params.data?.productType?.toLowerCase()
        );
        return (
          <input
            disabled={isDisabled}
            type="number"
            className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            value={params.value}
            // onInput={(e) => onChangeInput(params.data, Number((e.target as HTMLInputElement).value), 'quantity')}
            onInput={(e) =>
              params.node.setData({ ...params.node.data, quantity: Number((e.target as HTMLInputElement).value) })
            }
          />
        );
      }
    },
    {
      name: 'priceUOMId',
      label: 'UOM',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      cellClass: 'pl-2',
      minWidth: 180,
      cellRenderer: (params: ICellRendererParams) => {
        const { priceUOMId, priceListItemId } = params.data;
        const sourceUoMId = find(allPriceListItems, (pli) => pli.id === priceListItemId)?.priceUOMId ?? '';
        const sourceUoM = find(priceUoMOptions, (e) => e.id === sourceUoMId);
        const options = filter(priceUoMOptions, (e) => e.usageType === sourceUoM?.usageType);
        const conversionData = filter(
          allUoMCs ?? [],
          (UoMC: IUnitOfMeasureConversion) => UoMC.sourceUoM === sourceUoM?.measureUoM
        ).map((UoMc) => {
          const targetUoM = find(priceUoMOptions, (e) => e.measureUoM === UoMc.targetUoM);
          const middleChar = UoMc.expression.replace('source', '').replace('target', '').replace('value', '').trim();
          return {
            sourceUoM: sourceUoM?.measureUoM,
            targetUoM: targetUoM?.measureUoM,
            label: `${UoMc.sourceUoM} ${middleChar} ${UoMc.targetUoM} = ${UoMc.value}`
          };
        });
        return (
          <Flex>
            <select
              onChange={(e) => {
                const value = e.target.value;
                const priceUOMName = find(priceUoMOptions, (e) => e.id === value)?.name;
                params.node.setData({ ...params.node.data, priceUOMId: value, priceUOMName });
              }}
              className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              value={priceUOMId}
            >
              <option value="--Empty--">--Empty--</option>
              {map(options, (op) => (
                <option key={op.id} value={op.id}>
                  {op.measureUoM}
                </option>
              ))}
            </select>
            <Tooltip
              title={
                <Flex className="flex-col gap-1">
                  <Text level={2}>Conversions:</Text>
                  {conversionData.map((dim: any) => (
                    <Text key={dim.label} level={1}>
                      {dim.label}
                    </Text>
                  ))}
                </Flex>
              }
            >
              <InfoCircleOutlined className="text-[16px] text-[#1677ff] cursor-pointer ml-2" />
            </Tooltip>
          </Flex>
        );
      }
    },
    {
      cellClass: 'pl-2',
      name: 'sellingTerm',
      type: FieldDataTypes.picklist,
      hide: false,
      minWidth: 150,
      isEditable: true,
      isViewable: true,
      label: 'Selling Term',
      optionsKeyField: 'selectValue',
      span: 12,
      cellRenderer: (params: any) => {
        return isUpsellBag ? (
          <>{params.data?.sellingTerm}</>
        ) : (
          <input
            type="number"
            className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            value={params.value}
            // onInput={(e) => onChangeInput(params.data, Number((e.target as HTMLInputElement).value), 'sellingTerm')}
            onInput={(e) =>
              params.node.setData({ ...params.node.data, sellingTerm: Number((e.target as HTMLInputElement).value) })
            }
          />
        );
      }
    },
    {
      cellClass: 'cell pl-2',
      name: 'sellingFrequency',
      type: FieldDataTypes.input,
      hide: true,
      minWidth: 150,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Selling Frequency',
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'basePrice',
      type: FieldDataTypes.inputNumber,
      hide: false,
      minWidth: 150,
      isEditable: false,
      isViewable: true,
      label: 'Base Price',
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell pl-2',
      name: 'floorPrice', // this field to be renamed soon
      type: FieldDataTypes.inputNumber,
      hide: false,
      minWidth: 150,
      isEditable: false,
      isViewable: false,
      isViewableOnModal: true,
      label: 'CLP',
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      name: 'adjustmentType',
      type: FieldDataTypes.picklist,
      isEditable: false,
      isViewable: false,
      cellClass: 'pl-2',
      minWidth: 200,
      cellRenderer: (params: ICellRendererParams) => {
        return (
          <select
            onChange={(e) => {
              params.node.setData({ ...params.node.data, adjustmentType: e.target.value });
            }}
            className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          >
            <option value="--Empty--">--Empty--</option>
            {map(adjustmentTypeOptions, (op) => (
              <option key={op.selectValue} value={op.selectValue}>
                {op.displayName}
              </option>
            ))}
          </select>
        );
      }
    },
    {
      name: 'adjustmentValue',
      type: FieldDataTypes.inputNumber,
      isEditable: false,
      isViewable: false,
      cellClass: 'pl-2',
      minWidth: 150,
      cellRenderer: (params: ICellRendererParams) => {
        return (
          <input
            type="number"
            className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            value={params.value}
            onInput={(e) =>
              params.node.setData({ ...params.node.data, adjustmentValue: (e.target as HTMLInputElement).value })
            }
          />
        );
      }
    },
    {
      cellClass: 'cell pl-2',
      name: 'netUnitPrice',
      type: FieldDataTypes.inputNumber,
      hide: true,
      minWidth: 150,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Net Unit Price',
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell pl-2',
      name: 'netPrice',
      type: FieldDataTypes.inputNumber,
      hide: false,
      minWidth: 150,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      span: 12,
      isCurrencyFormat: true,
      isColorErrorText: true,
      cellRenderer: (params: ICellRendererParams) => {
        const children = params.node?.childrenAfterGroup;
        let value = params.data?.netPrice || 0;
        if (!isEmpty(children) && !params.data.netPrice) {
          value = children?.reduce((total, child) => total + (child.data.netPrice || 0), 0) || 0;
        }
        const findTransactionUnit = find(selectionMap?.[SelectionNames.Setup.Pli.Subs.transaction_unit], i => i.selectValue === params.data.transactionUnit);
        return value != null ? (
          <Tag
            style={{
              color: '#146D42',
              backgroundColor: '#CAF0DD',
              fontWeight: 'bold',
              padding: '10px 6px',
              borderRadius: '22px',
              display: 'inline-block',
              minWidth: '120px',
              textAlign: 'left',
              whiteSpace: 'nowrap',
              fontSize: '14px'
            }}
          >
            {formatCurrency(value, params.data.currencyIsoCode, findTransactionUnit?.displayName)}
          </Tag>
        ) : (
          <span>--</span>
        );
      }
    },
    {
      cellClass: 'cell pl-2',
      name: 'netUnitPrice',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Net Unit Price',
      span: 12,
      minWidth: 120,
      isCurrencyFormat: true,
      isColorErrorText: false
    },
    {
      cellClass: 'cell pl-2',
      name: 'extendedPrice',
      type: FieldDataTypes.input,
      hide: true,
      // icon: <FiUsers />,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Extended Price',
      span: 12,
      minWidth: 120,
      isCurrencyFormat: true,
      isColorErrorText: true
    },
    {
      cellClass: 'cell pl-2',
      name: 'baseExtendedPrice',
      type: FieldDataTypes.input,
      hide: true,
      minWidth: 120,
      isEditable: false,
      isViewable: true,
      label: 'Base Extended Price',
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'adjustedNetPrice',
      type: FieldDataTypes.input,
      hide: true,
      minWidth: 120,
      isEditable: false,
      isViewable: true,
      label: 'Adjustment Net Price',
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'startDate',
      type: FieldDataTypes.datetime,
      hide: false,
      // icon: <FaIndustry />,
      isEditable: isUpsellBag ? true : false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Start Date',
      span: 12,
      minWidth: 145,
      cellRenderer: (params: ICellRendererParams) => {
        return isUpsellBag
          ? inputCellRenderer({
            params,
            field: 'startDate',
            type: 'date',
            value: dayjs(params?.data?.startDate).format('YYYY-MM-DD'),
            onChange: (e) => {
              const value = e.target.value;
              const startDate = getUtcTimestampInMS(0, value);
              params.node.setData({ ...params.node.data, startDate });
            }
          })
          : convertDateToRender(params?.data?.startDate);
      }
    },
    {
      cellClass: 'cell pl-2',
      name: 'endDate',
      type: FieldDataTypes.datetime,
      hide: false,
      // icon: <FaIndustry />,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'End Date',
      span: 12,
      minWidth: 120,
      cellRenderer: (params: any) => {
        return convertDateToRender(params?.data?.endDate);
      }
    },
    {
      cellClass: 'cell pl-2',
      name: 'priceType',
      type: FieldDataTypes.input,
      hide: true,
      // icon: <CgWebsite />,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Rating Method',
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'committedUsageTenure',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Committed Usage',
      span: 12
    },
    {
      cellClass: 'cell pl-2',
      name: 'action',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      sortable: false,
      menuTabs: [],
      label: '',
      minWidth: 136,
      cellRenderer: (param: any) => {
        const lineItem: ILineItem = param.data;
        const childLineItems = map(param?.node?.childrenAfterGroup, (leaf) => leaf.data);
        return (
          <Flex className="h-full items-center justify-end">
            <Flex gap={8}>
              {param.data && (
                <>
                  {isFeatureX(lineItem) && (
                    <Button
                      type="text"
                      shape="circle"
                      icon={<FieldTimeOutlined />}
                      onClick={() =>
                        openCommittedUsageModal(
                          { childLineItems, parentLineItem: lineItem },
                          lineItem.productId,
                          lineItem?.committedUsageTenure
                        )
                      }
                    />
                  )}
                  {!isFeatureX(lineItem) && getRampIcon({ lineItem: lineItem, setOpenRampModal })}
                  <Button
                    type="text"
                    shape="circle"
                    icon={<DeleteOutlined />}
                    onClick={() => {
                      if (param.data) {
                        removeRow(param.data);
                        param.api?.applyTransaction({ remove: [param.data] });
                      }
                    }}
                  />
                </>
              )}
            </Flex>
          </Flex>
        );
      }
    }
  ];
  const viewableFields: IMetadata[] = [];
  if (objectSettings) {
    each(objectSettings?.listFields, (fieldDef) => {
      const metadata = cols.find((field) =>
        (field.name as string)?.toLowerCase().includes(fieldDef.name?.toLowerCase())
      );
      if (metadata) {
        viewableFields.push({ ...metadata, label: fieldDef.label, hide: false });
      } else {
        // console.log(`Field ${fieldDef.name} not found in metadatas`);
      }
    });
  } else {
    viewableFields.push(...cols.filter((field) => field?.isViewable));
  }
  // console.log({ viewableFields });
  return [...viewableFields, ...commonColumns];
};

export const getMDQBagMetadata = ({
  token,
  tlLineItems,
  priceUoMOptions,
  allUoMCs,
  allPriceListItems,
  onClickAdjustment,
  onClickMatrix,
  onOpenSimpleAdjustment,
  onClickConfig,
  objectSettings
}: {
  token: GlobalToken;
  tlLineItems: any;
  priceUoMOptions?: any[];
  allUoMCs?: IUnitOfMeasureConversion[];
  allPriceListItems: IPriceListItem[];
  removeRow: (data: any) => any;
  // onChangeTlItemPriceUOM: (fieldName: string, productItem: ILineItem, priceUOM: string) => any;
  // onChangeTlItemQuantity: (fieldName: string, productItem: ILineItem, tlItem: ILineItem, quantity: number) => any;
  onClickConfig: (data: ILineItem) => any;
  onClickAdjustment: (data: any) => any;
  onClickMatrix: (data: any) => any;
  onOpenSimpleAdjustment: (data: ILineItem) => void;
  setOpenRampModal?: (data: any) => any;
  openCommittedUsageModal?: any;
  objectSettings?: any;
}) => {
  const adjustmentActionSettings = objectSettings?.customFields;
  const cols: IMetadata[] = [
    {
      name: 'dimensions',
      isEditable: false,
      isViewable: true,
      children: map(tlLineItems, (locations, timeName) => ({
        headerName: timeName,
        minWidth: 150,
        // openByDefault: true,
        groupId: timeName,
        children: [
          {
            headerName: 'Net Price',
            minWidth: 150,
            headerGroupComponent: HeaderRenderer,
            headerGroupComponentParams: { name: 'List Price' },
            children: [
              {
                field: 'netPrice',
                headerName: '',
                minWidth: 150,
                cellRenderer: (params: any) => {
                  const priceField = isCustomerBundle(params?.data) ? 'floorPrice' : 'listPrice';
                  //const findTransactionUnit = find(selectionMap?.[SelectionNames.Setup.Pli.Subs.transaction_unit], i => i.selectValue === params.data.transactionUnit );
                  return <>{formatCurrency(params?.data?.[priceField] || 0, params.data.currencyIsoCode, params.data?.transactionUnit)}</>;
                }
              }
            ]
          },
          ...map(locations, (items, locationName) => ({
            headerName: locationName,
            headerGroupComponent: HeaderRenderer,
            headerGroupComponentParams: { name: locationName, index: Math.ceil(Math.random() * 6) },
            columnGroupShow: 'open',
            children: [
              {
                field: `${camelCase(timeName)}-${camelCase(locationName)}-quantity`,
                headerComponent: FieldNumberOutlined,
                headerClass: 'icon-header-cell',
                minWidth: 80,
                maxWidth: 80,
                cellRenderer: (params: any) => {
                  return (
                    <>
                      {isNumber(params.data?.[`${camelCase(timeName)}-${camelCase(locationName)}-quantity`]) ? (
                        <input
                          disabled={params.data?.productType === ProductType.CustomerBundleOption}
                          type="number"
                          className="quantity-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          value={params.value}
                          onInput={(e) => {
                            // onChangeTlItemQuantity(
                            //   `${camelCase(timeName)}-${camelCase(locationName)}`,
                            //   params.data,
                            //   params.data?.[`${camelCase(timeName)}-${camelCase(locationName)}-tlLineItem`],
                            //   Number((e.target as HTMLInputElement).value)
                            // )
                            const fieldName = `${camelCase(timeName)}-${camelCase(locationName)}`;
                            const quantity = Number((e.target as HTMLInputElement).value);
                            params.node.setData({
                              ...params.node.data,
                              [`${camelCase(timeName)}-${camelCase(locationName)}-quantity`]: (
                                e.target as HTMLInputElement
                              ).value,

                              [`${fieldName}-quantity`]: quantity,
                              [`${fieldName}-tlLineItem`]: {
                                ...params.node.data?.[`${fieldName}-tlLineItem`],
                                quantity
                              }
                            });
                          }}
                        />
                      ) : (
                        '--'
                      )}
                    </>
                  );
                }
              },
              {
                field: `${camelCase(timeName)}-${camelCase(locationName)}-netPrice`,
                // headerComponent: DollarCircleOutlined,
                headerName: 'Net Price',
                // headerClass: 'icon-header-cell',
                minWidth: 150,
                cellRenderer: (params: any) =>
                  isNumber(params.value) ? (
                    <Flex className="w-full justify-between items-center gap-2">
                      <span style={{ color: token?.colorErrorText }}>
                        {formatCurrency(params?.value || 0, params.data.currencyIsoCode, params.data.transactionUnit)}
                      </span>
                      <Flex gap={4} className="items-center">
                        {adjustmentActionSettings?.hasWaterfall && <Tooltip title="Waterfall">
                          <Button
                            type="text"
                            icon={<BarChartOutlined className="text-[14px]" />}
                            style={{ background: '#4947e0e0' }}
                            className="text-white size-[18px] rounded-full p-[1px]"
                            onClick={() =>
                              onClickAdjustment(
                                params.data?.[`${camelCase(timeName)}-${camelCase(locationName)}-tlLineItem`]
                              )
                            }
                          />
                        </Tooltip>}
                        {
                          adjustmentActionSettings?.hasAdjustments && <Tooltip title="Adjustment">
                            <Button
                              type="text"
                              icon={<PercentageOutlined className="text-[14px]" />}
                              style={{ background: '#87ee87e0' }}
                              className="text-white size-[18px] rounded-full p-[1px]"
                              onClick={() =>
                                onOpenSimpleAdjustment(
                                  params.data?.[`${camelCase(timeName)}-${camelCase(locationName)}-tlLineItem`]
                                )
                              }
                            />
                          </Tooltip>
                        }
                        {
                          adjustmentActionSettings?.hasMatrix && <Tooltip title="Edit matrix">
                            <Button
                              type="text"
                              icon={<EditOutlined className="text-[14px]" />}
                              style={{ background: '#4947e0e0' }}
                              className="text-white size-[18px] rounded-full p-[1px]"
                              onClick={() =>
                                onClickMatrix(
                                  params.data?.[`${camelCase(timeName)}-${camelCase(locationName)}-tlLineItem`]
                                )
                              }
                            />
                          </Tooltip>
                        }
                        {
                          adjustmentActionSettings?.hasConfigure && <Button
                            type="text"
                            shape="circle"
                            icon={<SettingOutlined className="text-[16px]" />}
                            onClick={() =>
                              onClickConfig(params.data?.[`${camelCase(timeName)}-${camelCase(locationName)}-tlLineItem`])
                            }
                          />
                        }
                      </Flex>
                    </Flex>
                  ) : (
                    '--'
                  )
              },
              {
                field: `${camelCase(timeName)}-${camelCase(locationName)}-priceUOMId`,
                headerName: 'UOM',
                minWidth: 150,
                maxWidth: 150,
                cellRenderer: (params: any) => {
                  const { priceListItemId } = params.data;
                  const sourceUoMId = find(allPriceListItems, (pli) => pli.id === priceListItemId)?.priceUOMId ?? '';
                  const sourceUoM = find(priceUoMOptions, (e) => e.id === sourceUoMId)?.measureUoM;
                  const options = filter(
                    allUoMCs ?? [],
                    (UoMC: IUnitOfMeasureConversion) => UoMC.sourceUoM === sourceUoM
                  ).map((UoMc) => {
                    const targetUoM = find(priceUoMOptions, (e) => e.measureUoM === UoMc.targetUoM);
                    const middleChar = UoMc.expression.replace('source', '').replace('value', '').trim();

                    return {
                      value: targetUoM?.id,
                      label: `${UoMc.sourceUoM} ${middleChar} ${UoMc.targetUoM} = ${UoMc.value}`
                    };
                  });
                  return (
                    <select
                      onChange={(e) => {
                        // onChangeTlItemPriceUOM(
                        //   `${camelCase(timeName)}-${camelCase(locationName)}`,
                        //   params.data,
                        //   e.target.value
                        // );
                        const fieldName = `${camelCase(timeName)}-${camelCase(locationName)}`;
                        const priceUOMId = e.target.value;
                        params.node.setData({
                          ...params.node.data,
                          [`${fieldName}-priceUOMId`]: priceUOMId,
                          [`${fieldName}-tlLineItem`]: { ...params.node.data?.[`${fieldName}-tlLineItem`], priceUOMId }
                        });
                      }}
                      value={params.value}
                      className="table-input w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    >
                      <option value="--Empty--">--Empty--</option>
                      {map(options, (op) => (
                        <option key={op.value} value={op.value}>
                          {op.label}
                        </option>
                      ))}
                    </select>
                  );
                }
              }
            ]
          }))
        ]
      }))
    }
    // {
    //   cellClass: 'cell',
    //   name: 'action',
    //   type: FieldDataTypes.text,
    //   hide: false,
    //   maxWidth: 100,
    //   isEditable: false,
    //   isViewable: true,
    //   sortable: false,
    //   menuTabs: [],
    //   label: '',
    //   minWidth: 136,
    //   cellRenderer: (param: any) => {
    //     const lineItem: ILineItem = param.data;
    //     const childLineItems = map(param?.node?.childrenAfterGroup, (leaf) => leaf.data);
    //     return (
    //       <Flex className="size-full items-center justify-end">
    //         <Flex gap={8}>
    //           {param.data && (
    //             <>
    //               {isFeatureX(lineItem) && (
    //                 <Button
    //                   type="text"
    //                   shape="circle"
    //                   icon={<FieldTimeOutlined />}
    //                   onClick={() =>
    //                     openCommittedUsageModal(
    //                       { childLineItems, parentLineItem: lineItem },
    //                       lineItem.productId,
    //                       lineItem?.committedUsageTenure
    //                     )
    //                   }
    //                 />
    //               )}
    //               {!isFeatureX(lineItem) && getRampIcon({ lineItem: lineItem, setOpenRampModal })}
    //               <Button
    //                 type="text"
    //                 shape="circle"
    //                 icon={<DeleteOutlined />}
    //                 onClick={() => {
    //                   if (param.data) {
    //                     removeRow(param.data);
    //                     param.api?.applyTransaction({ remove: [param.data] });
    //                   }
    //                 }
    //               />
    //             </>
    //           )}
    //         </Flex>
    //       </Flex>
    //     );
    //   }
    // }
  ];
  return [...cols, ...commonColumns];
};

export const getAdjustmentMetadata = ({
  currencyIsoCode,
  quoteId,
  selectionMap,
  allRecipes,
  onEditRecipeDiscount
}: {
  currencyIsoCode: any;
  quoteId: string;
  selectionMap: any;
  allRecipes: any;
  onEditRecipeDiscount?: (data: any) => any;
}) => {
  const cols: IMetadata[] = [
    {
      cellRenderer: priceRecipeNameCellRenderer,
      name: 'name',
      label: 'Name',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      minWidth: 210,
      rules: [{ required: true }],
      isRelatedEntityIcon: true,
      tagIcon: true
    },
    {
      name: 'displayName',
      label: 'Display Name',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true
    },
    {
      cellRenderer: (params: any) => {
        return <Text level={2}>{formatCurrency(params.value ?? 0, currencyIsoCode)}</Text>;
      },
      name: 'appliedOnAmount',
      label: 'Actual Price',
      isEditable: false,
      isViewable: true,
      type: FieldDataTypes.input
    },
    {
      name: 'adjustmentType',
      label: 'Type',
      type: FieldDataTypes.picklist,
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      tagColor: '#FA8C16',
      minWidth: 180,
      options: selectionMap?.[SelectionNames.Setup.Pli.Subs.adjustment_type],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    {
      cellRenderer: (params: any) => {
        return (
          <Flex className="size-full items-center">
            <Flex className="max-w-full gap-2 px-[7px] rounded cursor-pointer">
              {params.data?.pricingStrategy === 'markup' && <RiseOutlined style={{ color: '#067502' }} />}
              {params.data?.pricingStrategy === 'discount' && <FallOutlined style={{ color: '#AB0303' }} />}
              <Text level={2}>{formatCurrency(params.value ?? 0, currencyIsoCode)}</Text>
            </Flex>
          </Flex>
        );
      },
      name: 'adjustmentValue',
      type: FieldDataTypes.inputNumber,
      label: 'Value',
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true
    },
    {
      cellRenderer: (params: any) => {
        return <Text level={2}>{formatCurrency(params.value ?? 0, currencyIsoCode)}</Text>;
      },
      name: 'afterAdjustment',
      type: FieldDataTypes.input,
      label: 'After Adjustment',
      isEditable: false,
      isViewable: true
    },
    {
      name: 'netPrice',
      type: FieldDataTypes.inputNumber,
      label: 'Net Price',
      isEditable: false,
      isViewable: true
    },
    {
      name: 'info',
      type: FieldDataTypes.text,
      label: '',
      isEditable: false,
      isViewable: true,
      maxWidth: 80,
      cellRenderer: (params: any) => {
        const { name, discountSource, adjustmentType } = params.data;

        const parsedData = JSON.parse(discountSource);
        const updatedDiscountSrc = isArray(parsedData) ? parsedData : [parsedData];
        const currentRecipe = find(
          allRecipes,
          (recipe: IPriceRecipe) =>
            recipe.name?.toLowerCase()?.includes(name?.toLowerCase()) ||
            recipe?.priceType === SelectionNames.Setup.PriceRecipe.price_type.cumulative_range
        );

        const sortedDiscountSource = (updatedDiscountSrc || []).sort((a: any, b: any) => a.sequence - b.sequence);
        return (
          <Flex className="size-full items-center">
            <Popover
              content={
                <Flex vertical>
                  {map(sortedDiscountSource, (item: any) =>
                    item ? (
                      <>
                        <Text level={2}>
                          <span className="mr-2">{item?.key}:</span>
                          <b>{item?.value}</b>
                        </Text>
                      </>
                    ) : (
                      ''
                    )
                  )}
                </Flex>
              }
              placement="top"
            >
              <Button type="text" shape="circle" icon={<InfoCircleOutlined />} className="size-[32px] shadow-lg" />
            </Popover>
            {adjustmentType === 'Recipe' &&
              currentRecipe?.scope === 'quote' &&
              currentRecipe.scopeValue === quoteId &&
              onEditRecipeDiscount && (
                <Button
                  type="text"
                  shape="circle"
                  icon={<EditOutlined />}
                  className="size-[32px] shadow-lg"
                  onClick={() => onEditRecipeDiscount(params.data)}
                />
              )}
          </Flex>
        );
      }
    }
  ];

  return cols;
};
