import React from 'react';

import { PlusCircleOutlined, PlusOutlined, SettingOutlined, ShoppingOutlined } from '@ant-design/icons';
import { ColDef, ICellRendererParams, ValueFormatterParams } from 'ag-grid-community';
import { Badge, Button, Col, Flex, Row, Tooltip, TreeDataNode } from 'antd';
import { each, filter, find, has, includes, isEmpty, keys, map, pickBy, some, uniqBy } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { AddToBagFunc } from '@/contexts/CatalogContext';
import { mapEntityIcon } from '@/helpers/common/icon';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { GraphNodeData, GraphSelectNode } from '@/types/graph';
import { IPriceListItem } from '@/types/setup';
import { IAttribute, IAttributeGroup, IAttributeValue } from '@/types/setup/attribute';
import { IGroupTemplate } from '@/types/setup/group';
import { IOptionGroup } from '@/types/setup/optionGroup';
import { IBundleProduct, IProduct, ProductType } from '@/types/setup/product';
import { filterProductByType } from '@/utils/bagUtils';
import { formatCurrency } from '@/utils/currency';

import GenericFormItem from '../common/form/GenericFormItem';
import { getProductMetadata } from '../common/metadata/setup';
import { QuoteAddProductsStepRowData } from '../cpq/quote/modal/QuoteFormModal';
import { Text } from '../custom/Typography';

export const mapProdTypeColor = {
  [ProductType.Feature.toLowerCase()]: 'blue',
  [ProductType.FeatureX.toLowerCase()]: 'cyan',
  [ProductType.Standalone.toLowerCase()]: 'volcano',
  [ProductType.Bundle.toLowerCase()]: 'green',
  [ProductType.CustomerBundle.toLowerCase()]: 'green'
};

export const mapSelectedOptions = (
  formSelectedValues: any,
  attributeGroups: {
    attributeGroup: IAttributeGroup;
    template: IGroupTemplate;
    attributes: IAttribute[];
  }[]
) => {
  const attributeGroupsPayload: any[] = [];
  each(formSelectedValues, (selectedAttrMap, agId) => {
    const findAGbyId = find(attributeGroups, (ag) => ag.template.id === agId);
    if (!isEmpty(findAGbyId)) {
      const attributePayload: (IAttribute & { attributeValues: IAttributeValue[] })[] = [];
      each(selectedAttrMap, (selectedAttrValue, selectedAttrId) => {
        if (selectedAttrValue) {
          const findAttributeById = find(findAGbyId?.attributes, (attribute) => attribute.id === selectedAttrId);
          if (findAttributeById?.attributeType === 'checkbox') {
            const pickSelectedAttributes = keys(pickBy(selectedAttrValue, (attribute) => attribute === true));
            const filterSelectedAttrs = filter(findAttributeById.attributeValues, (attributeValue) =>
              includes(pickSelectedAttributes, attributeValue.id)
            );

            if (!isEmpty(filterSelectedAttrs)) {
              attributePayload.push({
                ...findAttributeById,
                attributeValues: filterSelectedAttrs
              });
            }
          } else if (findAttributeById?.attributeType === 'picklist') {
            const findAttrVal = find(
              findAttributeById.attributeValues,
              (val: IAttributeValue) => val?.id === selectedAttrValue
            );

            attributePayload.push({
              ...findAttributeById,
              attributeValues: findAttrVal ? [findAttrVal] : []
            });
          } else if (findAttributeById) {
            attributePayload.push({
              ...findAttributeById,
              attributeValues: [selectedAttrValue]
            });
          }
        }
      });

      if (!isEmpty(attributePayload)) {
        attributeGroupsPayload.push({
          attributeGroupId: findAGbyId.template.id,
          attributeGroupName: findAGbyId.template.name,
          attributes: attributePayload
        });
      }
    }
  });
  return attributeGroupsPayload;
};

export const convertSelectedOptionsForm = (options: any[]) => {
  let convertedOptions: any = {};
  each(options, (attrGrp: any) => {
    let attrs: any = {};

    each(attrGrp.attributes, (attr: any) => {
      let checkboxVals: any = {};
      each(attr.attributeValues, (val) => {
        if (attr.attributeType === FieldDataTypes.checkbox) checkboxVals[val.id] = true;
      });

      attrs[attr.id] = attr.attributeType === FieldDataTypes.checkbox ? checkboxVals : attr.attributeValues[0].id;
    });

    convertedOptions[attrGrp.id] = attrs;
  });

  return convertedOptions;
};

export const getOptionGroupColumns = () => {
  const cols: ColDef[] = [
    {
      field: 'name',
      cellRenderer: 'agGroupCellRenderer',
      cellRendererParams: { innerRenderer: 'nameGroupCellRenderer' }
    }
    // { field: 'minOptions', valueFormatter: (p: any) => p.value.toString() },
    // { field: 'maxOptions', valueFormatter: (p: any) => p.value.toString() },
    // { field: 'minTotalQuantity', headerName: 'Default Quantity', valueFormatter: (p: any) => p.value.toString() }
    // { field: 'maxTotalQuantity', headerName: 'Max Quantity', valueFormatter: (p: any) => p.value.toString() },
  ];
  return cols;
};

// eslint-disable-next-line no-unused-vars
export const getConfigOptionColumns = () => {
  const cols: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.text,
      isEditable: true,
      isViewable: true,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      cellRenderer: (params: ICellRendererParams) => params.data.product.name
    },
    {
      name: 'quantity',
      type: FieldDataTypes.text,
      isEditable: true,
      isViewable: true,
      cellEditor: 'agNumberCellEditor',
      valueFormatter: (p: ValueFormatterParams) => p.value ?? p.data.priceListItem.defaultQuantity
    },
    {
      name: 'listPrice',
      type: FieldDataTypes.text,
      isEditable: true,
      isViewable: true,
      label: 'List Price',
      cellRenderer: (params: ICellRendererParams) => {
        return (
          <Text level={2}>
            {formatCurrency(params.data.priceListItem.listPrice ?? 0, params.data.priceListItem.currencyIsoCode)}
          </Text>
        );
      }
    }
  ];

  return cols;
};

// get rowData of ConfigOptionTable
export const getConfigOptionTreeData = (optionGroup: any) => {
  const processOptionGroup = (optionGroup: any, parentGroupIds: string[] = []) => {
    const treeData = [];

    const currentGroupIds = [...parentGroupIds, optionGroup.id];

    treeData.push({
      ...optionGroup,
      groupIds: currentGroupIds
    });

    map(optionGroup.options, (option) => {
      treeData.push({ ...option, groupIds: [...currentGroupIds, option.id] });
    });

    if (optionGroup.productBundles) {
      map(optionGroup.productBundles, (bundle) => {
        const bundleGroupIds: string[] = [...currentGroupIds, bundle.id];
        treeData.push({ ...bundle, groupIds: bundleGroupIds });

        if (bundle.optionGroups) {
          map(bundle.optionGroups, (nestedOptionGroup) => {
            treeData.push(...processOptionGroup(nestedOptionGroup, bundleGroupIds));
          });
        }
      });
    }
    return treeData;
  };

  let treeData: any[] = [];
  // Process each top-level option group without including it in the result
  map(optionGroup.options, (option) => {
    treeData.push({ ...option, groupIds: [option.id] });
  });

  if (!isEmpty(optionGroup.productBundles)) {
    map(optionGroup.productBundles, (bundle) => {
      const bundleGroupIds = [bundle.id];
      treeData.push({ ...bundle, groupIds: bundleGroupIds });

      if (!isEmpty(bundle.optionGroups)) {
        map(bundle.optionGroups, (nestedOptionGroup) => {
          treeData.push(...processOptionGroup(nestedOptionGroup, bundleGroupIds));
        });
      }
    });
  }

  return treeData;
};

// this func is used for format data to treeData of antd Tree (view selectedOptions)
export const getSelectedConfigOptionTreeData = (root: IOptionGroup, selectedOptions: any[]) => {
  const selectedIds = map(selectedOptions, (option) => option.id);

  const convertToAntTreeDataNode = (OG: IOptionGroup, selectedIds: string[]) => {
    const children: TreeDataNode[] = [];

    // Convert options to TreeDataNode
    if (OG.options) {
      map(OG.options, (option) => {
        const isSelected = includes(selectedIds, option.id);
        children.push({
          title: (
            <Flex gap={4} className={`px-2 ${isSelected ? 'bg-blue-200' : ''}`}>
              {mapEntityIcon({ entity: option.type, size: 20 })}
              <Text level={1} ellipsis>
                {option.name}
              </Text>
              <span className="text-blue-600">(${option?.priceListItems?.[0]?.listPrice})</span>
            </Flex>
          ),
          key: option.id,
          children: []
        });
      });
    }

    // Convert product bundles and nested option groups to TreeDataNode
    if (OG.productBundles) {
      map(OG.productBundles, (bundle) => {
        const bundleChildren: TreeDataNode[] = [];

        if (bundle.optionGroups) {
          map(bundle.optionGroups, (nestedOptionGroup) => {
            bundleChildren.push(convertToAntTreeDataNode(nestedOptionGroup, selectedIds));
          });
        }
        const isSelected = includes(selectedIds, bundle.id);
        children.push({
          title: (
            <Flex gap={4} className={`px-2 ${isSelected ? 'bg-blue-200' : ''}`}>
              {mapEntityIcon({ entity: 'bundle', size: 20 })}
              <Text level={1} ellipsis>
                {bundle.name}
              </Text>
              <span className="text-blue-600">(${bundle?.priceListItems?.[0].listPrice})</span>
            </Flex>
          ),
          key: bundle.id,
          children: bundleChildren
        });
      });
    }

    const isSelected = includes(selectedIds, OG.id);
    return {
      title: (
        <Flex gap={4} className={`px-2 ${isSelected ? 'bg-blue-100' : ''}`}>
          {mapEntityIcon({ entity: OG.type, size: 20 })}
          <Text level={1} ellipsis>
            {OG.name}
          </Text>
        </Flex>
      ),
      key: OG.id,
      children
    };
  };

  return convertToAntTreeDataNode(root, selectedIds).children;
};

// quantity and list price inputs inside node
// eslint-disable-next-line no-unused-vars
const NodeFieldsRenderer = (item: IProduct | IBundleProduct, onClickAdd: (data: any) => any) => {
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Row gutter={20}>
        <Col span={12}>
          <GenericFormItem
            field={{
              name: [item.id, 'quantity'],
              type: FieldDataTypes.inputNumber,
              label: 'Quantity',
              isEditable: true,
              isViewable: true
            }}
          />
        </Col>
        <Col span={12}>
          <GenericFormItem
            field={{
              name: [item.id, 'listPrice'],
              type: FieldDataTypes.inputNumber,
              label: 'List Price',
              isDisabled: true,
              isEditable: true,
              isViewable: true
            }}
          />
        </Col>
      </Row>
      <Tooltip color="black" title="Add Atribute">
        <Button
          shape="circle"
          type="text"
          icon={<PlusCircleOutlined style={{ fontSize: 26 }} />}
          onClick={() => onClickAdd(item)}
          className="absolute -top-10 right-0"
        />
      </Tooltip>
    </div>
  );
};

// this used for format data to tree data of graph view
export const getConfigOptionGraphData = (
  OG: IOptionGroup,
  selectedOptions: any[],
  onSelectNode: GraphSelectNode,
  onClickAdd: (data: any) => any // eslint-disable-line no-unused-vars
) => {
  const selectedIds = map(selectedOptions, (op) => op.id);

  const convertToGraphData = (
    rootOGId: string,
    OG: IOptionGroup,
    selectedIds: string[],
    onSelectNode: GraphSelectNode,
    onClickAdd: (data: any) => any // eslint-disable-line no-unused-vars
  ) => {
    const data: GraphNodeData = {
      name: OG.name,
      data: OG,
      attributes: { level: 2, entity: 'optionGroup' },
      content: (
        <Row gutter={[0, 8]} onClick={(e) => e.stopPropagation()}>
          <Col span={12}>
            <Text level={2}>Min Options: {OG.minOptions}</Text>
          </Col>
          <Col span={12}>
            <Text level={2}>Min Quantity: {OG.minTotalQuantity}</Text>
          </Col>
          <Col span={12}>
            <Text level={2}>Max Options: {OG.maxOptions}</Text>
          </Col>
          <Col span={12}>
            <Text level={2}>Max Quantity: {OG.maxTotalQuantity}</Text>
          </Col>
        </Row>
      )
    };
    const children: GraphNodeData[] = [];

    // Convert options to TreeDataNode
    if (OG.options) {
      map(OG.options, (option) => {
        children.push({
          data: { rootOGId, ...option },
          name: option.name,
          selected: includes(selectedIds, option.id),
          children: [],
          attributes: { entity: option.type, level: 3 },
          content: NodeFieldsRenderer(option, onClickAdd),
          onSelectNode
        });
      });
    }

    // Convert product bundles and nested option groups to TreeDataNode
    if (OG.productBundles) {
      map(OG.productBundles, (bundle) => {
        const bundleChildren: GraphNodeData[] = [];

        if (bundle.optionGroups) {
          map(bundle.optionGroups, (nestedOptionGroup) => {
            bundleChildren.push(convertToGraphData(rootOGId, nestedOptionGroup, selectedIds, onSelectNode, onClickAdd));
          });
        }
        children.push({
          data: { rootOGId, ...bundle },
          name: bundle.name,
          selected: includes(selectedIds, bundle.id),
          attributes: { level: 3, entity: 'bundle' },
          children: bundleChildren,
          content: NodeFieldsRenderer(bundle, onClickAdd),
          onSelectNode
        });
      });
    }

    return { ...data, children };
  };

  return convertToGraphData(OG.id, OG, selectedIds, onSelectNode, onClickAdd);
};

export const getInitialGraphFormValues = (OGs: IOptionGroup[]) => {
  const convertToPriceQuantityObject = (OG: IOptionGroup, result: { [key: string]: any } = {}) => {
    // Add options to result
    if (OG.options) {
      map(OG.options, (option) => {
        result[option.id] = {
          listPrice: option.priceListItems?.[0]?.listPrice,
          quantity: option.priceListItems?.[0]?.defaultQuantity || 1
        };
      });
    }

    // Add product bundles and nested option groups to result
    if (OG.productBundles) {
      map(OG.productBundles, (bundle) => {
        result[bundle.id] = {
          listPrice: bundle.priceListItems?.[0].listPrice,
          quantity: bundle?.defaultQuantity || bundle.priceListItems?.[0].defaultQuantity || 1
        };

        if (bundle.optionGroups) {
          map(bundle.optionGroups, (nestedOptionGroup) => {
            convertToPriceQuantityObject(nestedOptionGroup, result);
          });
        }
      });
    }

    return result;
  };

  let formInitialVals: any = {};
  map(OGs, (OG) => {
    formInitialVals = { ...formInitialVals, ...convertToPriceQuantityObject(OG) };
  });

  return formInitialVals;
};

// Function to update the quantity of a specific item
const updateQuantityInOptionGroup = (optionGroup: IOptionGroup, itemId: string, newQuantity: string | number) => {
  // Update options
  const updatedOptions = map(optionGroup.options, (option) => {
    if (option.id === itemId) {
      return { ...option, quantity: newQuantity };
    }
    return option;
  });

  // Update product bundles and nested option groups
  const updatedProductBundles: IBundleProduct[] = map(optionGroup.productBundles, (bundle) => {
    if (bundle.id === itemId) {
      return { ...bundle, quantity: newQuantity };
    }
    if (bundle.optionGroups) {
      const updatedOptionGroups = map(bundle.optionGroups, (nestedOptionGroup) =>
        updateQuantityInOptionGroup(nestedOptionGroup, itemId, newQuantity)
      );
      return { ...bundle, optionGroups: updatedOptionGroups };
    }
    return bundle;
  });

  return {
    ...optionGroup,
    options: updatedOptions,
    productBundles: updatedProductBundles
  } as IOptionGroup;
};

export const updateQuantityFromGraphForm = (OGs: IOptionGroup[], itemId: string, newQuantity: string | number) => {
  let updatedOGs: IOptionGroup[] = [];
  map(OGs, (OG) => {
    updatedOGs = [...updatedOGs, updateQuantityInOptionGroup(OG, itemId, newQuantity)];
  });

  return updatedOGs;
};

// Function to collect selected options and bundles based on initialSelectedOptions
const collectSelectedOptionsAndBundles = (
  optionGroup: IOptionGroup,
  initialSelectedOptions: string[],
  collected: any[] = []
) => {
  // Collect matching options
  const selectedOptions: IProduct[] = filter(optionGroup.options, (option) =>
    initialSelectedOptions.includes(option.id)
  );
  collected.push(...selectedOptions);

  // Collect matching product bundles
  const selectedProductBundles = filter(optionGroup.productBundles, (bundle) =>
    initialSelectedOptions.includes(bundle.id)
  );
  collected.push(...selectedProductBundles);

  // Recursively collect from nested option groups
  map(optionGroup.productBundles, (bundle) => {
    if (bundle.optionGroups) {
      map(bundle.optionGroups, (nestedOptionGroup) =>
        collectSelectedOptionsAndBundles(nestedOptionGroup, initialSelectedOptions, collected)
      );
    }
  });

  return collected;
};

export const getSelectedOptionsAndBundles = (OGs: IOptionGroup[], initialSelectedOptions: string[]) => {
  const result: any = {};
  each(OGs, (OG) => {
    result[OG.id] = collectSelectedOptionsAndBundles(OG, initialSelectedOptions);
  });

  return result;
};

type mapCatalogViewTreeNodeParams = {
  treeData: GraphNodeData;
  bagItems: ILineItem[];
  addProdsToBag: AddToBagFunc;
  setConfigedProduct: React.Dispatch<
    React.SetStateAction<{ product: IProduct; priceListItem: IPriceListItem } | undefined>
  >;
  // setConfigedProduct: React.Dispatch<React.SetStateAction<IProduct | undefined>>;
  setConfigedLineItem: (item: ILineItem) => any; // eslint-disable-line no-unused-vars
  setConfigedFeatureX: React.Dispatch<React.SetStateAction<IProduct | undefined>>;
};
export const mapCatalogViewTreeNode = ({
  treeData,
  bagItems,
  addProdsToBag,
  setConfigedLineItem,
  setConfigedProduct,
  setConfigedFeatureX
}: mapCatalogViewTreeNodeParams): GraphNodeData => {
  const prod = treeData.data;
  const isAddBagType =
    prod?.data?.type === ProductType.Feature.toLowerCase() ||
    prod?.data?.type === ProductType.Standalone.toLowerCase() ||
    prod?.data?.type === ProductType.Kit.toLowerCase() ||
    prod?.data?.type === ProductType.SalesItem.toLowerCase();

  const existingLineItem = find(bagItems, (item) => item.productId === prod.id);

  const handleClickAction = async () => {
    if (!existingLineItem && isAddBagType) {
      const lineItems = await addProdsToBag([prod]);
      if (lineItems) {
        setConfigedLineItem(lineItems[0]);
      }
    } else if (!isAddBagType) {
      if (prod?.data?.type === ProductType.FeatureX.toLowerCase()) setConfigedFeatureX(prod);
      if (
        prod?.data?.type === ProductType.Bundle.toLowerCase() ||
        prod?.data?.type.toLowerCase() === ProductType.CustomerBundle.toLowerCase()
      )
        setConfigedProduct(prod);
      if (prod?.data?.type === ProductType.CustomerBundle.toLowerCase()) setConfigedProduct(prod);
    }
  };

  return {
    ...treeData,
    ...(treeData.data?.type === 'Product'
      ? {
          content: (
            <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2">
              <Tooltip color="black" title={isAddBagType ? 'Add to bag' : 'Config'}>
                <Badge count={existingLineItem?.quantity}>
                  <Button
                    type="primary"
                    shape="circle"
                    icon={
                      isAddBagType ? (
                        <ShoppingOutlined style={{ fontSize: 16 }} />
                      ) : (
                        <SettingOutlined style={{ fontSize: 16 }} />
                      )
                    }
                    onClick={handleClickAction}
                  />
                </Badge>
              </Tooltip>
            </div>
          )
        }
      : {}),
    children:
      treeData.data?.type === 'Product'
        ? []
        : [
            ...map(treeData.children, (child) =>
              mapCatalogViewTreeNode({
                treeData: child,
                bagItems,
                addProdsToBag,
                setConfigedProduct,
                setConfigedLineItem,
                setConfigedFeatureX
              })
            )
          ]
  };
};

export const mapCatalogBundleOptionsTable = (bundleDatas: any[], bagItems: ILineItem[] | undefined) => {
  const results: IProduct[] = [];
  each(bundleDatas, ({ bundleProductData, allNestedOptions }) => {
    const existingLineItem = find(bagItems, (item) => item.productId === bundleProductData.id);
    // const totalOptionListPrice = round(
    //   reduce(
    //     allNestedOptions,
    //     (sum, option) => sum + (option.priceListItems[0]?.listPrice * option.priceListItems[0]?.defaultQuantity || 0),
    //     0
    //   ),
    //   2
    // );
    results.push({
      ...bundleProductData,
      data: bundleProductData,
      // listPrice: totalOptionListPrice,
      listPrice: bundleProductData.priceListItem?.listPrice,
      defaultQuantity: bundleProductData.priceListItem?.defaultQuantity,
      tree: [bundleProductData.id],
      productLineItem: existingLineItem,
      lineItemQuantity: existingLineItem?.quantity
    });
    // console.log({bundleProductData});
    results.push(
      ...map(allNestedOptions, (option) => ({
        ...option,
        listPrice: option.priceListItem?.listPrice,
        defaultQuantity: option.priceListItem?.defaultQuantity,
        tree: [bundleProductData.id, option.id],
        lineItemQuantity: ''
      }))
    );
  });

  return results;
};

export const mapCatalogProductsRowData = (
  allBundleProductLines: IProduct[],
  bagItems: ILineItem[] | undefined,
  includeTypes?: ProductType[]
) => {
  return map(allBundleProductLines, (productLine) => {
    const existingLineItem = find(bagItems, (item) => item.productId === productLine.productId);
    return {
      ...productLine,
      ...productLine.data,
      lineItemQuantity: existingLineItem?.quantity,
      productLineItem: existingLineItem,
      tree: [productLine.id]
    };
  }).filter(
    (prod) => !includeTypes || some(includeTypes, (type) => type.toLowerCase() === prod.data?.type.toLowerCase())
  );
};

export const getCatalogListViewTableColumns = ({
  onAddToBag,
  onQuickAddBundle,
  noAction
}: {
  // eslint-disable-next-line no-unused-vars
  onAddToBag?: (data: any) => any;
  // eslint-disable-next-line no-unused-vars
  onQuickAddBundle?: (data: any) => any;
  noAction?: boolean;
}) => {
  const cols: IMetadata[] = [
    // {
    //   cellRenderer: (params: any) => {
    //     return <>{params.value ?? params?.data?.name}</>;
    //   },
    //   name: 'productName',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   isEditable: true,
    //   isViewable: true
    // },
    {
      cellRenderer: (params: ICellRendererParams) => {
        return <>{params.value ?? params.data?.defaultQuantity ?? params.data.priceListItem?.defaultQuantity}</>;
      },
      name: 'quantity',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true
    },
    // {
    //   name: 'name',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   isEditable: true,
    //   isViewable: true
    // },
    // {
    //   name: 'defaultQuantity',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   isEditable: true,
    //   isViewable: true
    // },
    {
      name: 'listPrice',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      // label: 'IRP',
      label: 'List Price ',
      cellRenderer: (params: any) => {
        // console.log(params.data);

        return !has(params.data?.priceListItem, 'listPrice') ? undefined : (
          <Text level={2}>
            {formatCurrency(params.data?.priceListItem?.listPrice ?? 0, params.data?.priceListItem?.currencyIsoCode)}
          </Text>
        );
      }
      // cellRenderer: (params: any) => <Tag color="success">{params.value}</Tag>
    },
    {
      cellRenderer: (params: any) => {
        return !has(params.data?.priceListItem, 'clp') ? undefined : (
          <Text level={2}>{formatCurrency(params.data?.priceListItem?.clp ?? 0, params.data?.currencyIsoCode)}</Text>
        );
      },
      name: 'clp',
      type: FieldDataTypes.text,
      hide: false,
      label: 'CLP',
      isEditable: false,
      isViewable: false,
      minWidth: 120,
      span: 12
    },
    {
      name: 'status',
      type: FieldDataTypes.text,
      hide: false,
      label: 'Status',
      isEditable: false,
      isViewable: false,
      minWidth: 120,
      span: 12
    }
    // {
    //   cellRenderer: (params: any) => {
    //     return <Text level={2}>{params.data?.version}</Text>;
    //   },
    //   name: '_',
    //   type: FieldDataTypes.text,
    //   hide: false,
    //   label: 'Version',
    //   isEditable: false,
    //   isViewable: true,
    //   minWidth: 90,
    //   span: 12
    // }
  ];
  if (!noAction) {
    cols.push(
      ...[
        {
          cellClass: 'cell',
          name: 'bagLineItem',
          type: FieldDataTypes.text,
          hide: false,
          isEditable: false,
          isViewable: true,
          sortable: false,
          menuTabs: [],
          label: '',
          cellRenderer: (param: any) => {
            const isShowButton = [
              ProductType.Bundle.toLowerCase(),
              ProductType.CustomerBundle.toLowerCase(),
              ProductType.Standalone.toLowerCase()
            ].includes(param.data?.priceListItem?.productType?.toLowerCase());
            // console.log(param.data);
            if (isShowButton) {
              return param.value ? (
                <Button type="text" className="size-[20px] rounded-full p-[2px] bg-orange-600 text-white">
                  {param.value.quantity}
                </Button>
              ) : (
                <Flex className="h-full items-center gap-2">
                  {param.data.product?.hasattributes && (
                    <Tooltip color="black" title="Config">
                      <Button
                        type="text"
                        icon={<SettingOutlined className="text-[12px]" />}
                        onClick={() => onAddToBag?.(param.data)}
                        className="size-[20px] rounded-full p-[2px]"
                        style={{ background: '#52C41A', color: 'white' }}
                      />
                    </Tooltip>
                  )}
                  {!param.data.product?.hasattributes && (
                    <Tooltip title={'Add to Bag'} color="black">
                      <Button
                        type="text"
                        icon={<PlusOutlined className="text-[12px]" />}
                        onClick={() => onQuickAddBundle?.(param.data)}
                        className="size-[20px] rounded-full p-[2px]"
                        style={{ background: '#52C41A', color: 'white' }}
                      />
                    </Tooltip>
                  )}
                </Flex>
              );
            }
            return <></>;
          }
        }
      ]
    );
  }

  return cols;
};

export const getCatalogTableColumns = ({
  showCheckbox = true,
  onAddToBag,
  onQuickAddBundle,
  noAction,
  fromQuote
}: {
  showCheckbox?: boolean;
  // eslint-disable-next-line no-unused-vars
  onAddToBag?: (data: any) => any;
  // eslint-disable-next-line no-unused-vars
  onQuickAddBundle?: (data: any) => any;
  noAction?: boolean;
  fromQuote?: boolean;
}) => {
  const productColumns: any = filter(getProductMetadata({ showCheckbox }), (i) =>
    includes(['name', 'model', 'hasattributes'], i.name)
  );
  productColumns.push({
    name: 'type',
    type: FieldDataTypes.picklist,
    isEditable: false,
    isViewable: true,
    optionsKeyField: 'selectValue',
    optionsNameField: 'displayName',
    selectionObjectName: SelectionNames.Setup.Product.type
  });
  productColumns.push({
    name: 'productCode',
    type: FieldDataTypes.input,
    hide: false,
    isEditable: true,
    isViewable: true
  });
  // productColumns.push({
  //   name: 'status',
  //   type: FieldDataTypes.text,
  //   hide: false,
  //   label: 'Status',
  //   isEditable: false,
  //   isViewable: true,
  //   minWidth: 120,
  //   span: 12
  // });
  productColumns.push({
    cellRenderer: (params: any) => {
      const pli = params.data?.priceListItem;
      // console.log(pli);

      return <Text level={2}>{formatCurrency(pli?.listPrice || 0, params.data.priceListItem?.currencyIsoCode)}</Text>;
    },
    name: 'listPrice',
    label: 'List Price',
    isViewable: true,
    // minWidth: 120,
    span: 12
  });
  productColumns.push({
    name: 'priceUOMId',
    label: 'UOM',
    isViewable: true,
    // minWidth: 120,
    span: 12
  });
  // productColumns.push({
  //   cellRenderer: (params: any) => {
  //     const pli = params.data?.priceListItem;
  //     return <Text level={2}>{formatCurrency(pli?.clp || 0, params.data.priceListItem?.currencyIsoCode)}</Text>;
  //   },
  //   name: 'clp',
  //   label: 'CLP',
  //   isViewable: true,
  //   // minWidth: 120,
  //   span: 12
  // });
  // if (fromQuote) {
  //   productColumns.push({
  //     cellRenderer: (params: any) => {
  //       const pli = params.data?.priceListItem;
  //       return <Text level={2}>{formatCurrency(pli?.listPrice || 0, pli?.currencyIsoCode)}</Text>;
  //     },
  //     name: 'irp',
  //     label: 'IRP',
  //     isViewable: true,
  //     // minWidth: 120,
  //     span: 12
  //   });
  // }
  if (fromQuote) {
    productColumns.push({
      name: 'defaultQuantity',
      label: 'Quantity',
      isViewable: true,
      // minWidth: 100,
      span: 12
    });
  }
  productColumns.push({
    cellRenderer: (params: any) => {
      return <Text level={2}>{params.data?.productLine?.categoryName || '--'}</Text>;
    },
    name: 'categoryName',
    label: 'Category',
    hide: true,
    isViewable: true,
    // minWidth: 120,
    span: 12
  });
  if (!noAction) {
    productColumns.push(
      ...[
        {
          cellClass: 'cell',
          name: 'bagLineItem',
          type: FieldDataTypes.text,
          hide: false,
          isEditable: false,
          isViewable: true,
          sortable: false,
          menuTabs: [],
          label: '',
          cellRenderer: (param: any) => {
            return param.value ? (
              <Button type="text" className="size-[20px] rounded-full p-[2px] bg-orange-600 text-white">
                {param.value.quantity}
              </Button>
            ) : (
              <Flex className="h-full items-center gap-2">
                <Tooltip
                  title={param.data?.data?.type === ProductType.Standalone.toLowerCase() ? 'Add to Bag' : 'Configure'}
                  color="black"
                >
                  {/* <Badge count={param.value}> */}
                  <Button
                    type="text"
                    icon={
                      param.data?.data?.type === ProductType.Standalone.toLowerCase() ? (
                        <PlusOutlined className="text-[12px]" />
                      ) : (
                        <SettingOutlined className="text-[12px]" />
                      )
                    }
                    onClick={() => onAddToBag?.(param.data)}
                    className="size-[20px] rounded-full p-[2px]"
                    style={{ background: '#52C41A', color: 'white' }}
                  />
                  {/* </Badge> */}
                </Tooltip>
                {param.data?.data?.type !== ProductType.Standalone.toLowerCase() && (
                  <Tooltip title={'Add to Bag'} color="black">
                    <Badge count={param.value} offset={[10, 10]}>
                      <Button
                        type="text"
                        icon={<PlusOutlined className="text-[12px]" />}
                        onClick={() => onQuickAddBundle?.(param.data)}
                        className="size-[20px] rounded-full p-[2px]"
                        style={{ background: '#52C41A', color: 'white' }}
                      />
                    </Badge>
                  </Tooltip>
                )}
              </Flex>
            );
          }
        }
      ]
    );
  }
  // console.log(productColumns);
  return productColumns;
};

export const splitCatalogProducts = (allProducts: { product: IProduct; priceListItem: IPriceListItem }[]) => {
  const uniqProducts = uniqBy(allProducts, 'product.id');

  const splitted = {
    [ProductType.Feature]: filterProductByType(uniqProducts, ProductType.Feature),
    [ProductType.FeatureX]: filterProductByType(uniqProducts, ProductType.FeatureX),
    [ProductType.Standalone]: filterProductByType(uniqProducts, ProductType.Standalone),
    [ProductType.Bundle]: filterProductByType(uniqProducts, ProductType.Bundle),
    [ProductType.CustomerBundle]: filterProductByType(uniqProducts, ProductType.CustomerBundle)
  };
  return splitted;
};

export const processCatalogProductsRowData = (
  productLines: any[],
  allProducts: IProduct[],
  allPLIs: IPriceListItem[],
  bagItems: ILineItem[]
) => {
  const rowData: QuoteAddProductsStepRowData[] = [];
  // console.log(allProductBundle);
  each(productLines, (productLine) => {
    const bundleData = find(allProducts, (prod) => prod.id === productLine.productId);
    const bagLineItem = find(bagItems, (item) => item.productId === productLine.productId);
    const priceListItem = find(allPLIs, (pli) => pli.productId === productLine.productId);

    // console.log(bundleData);
    if (bundleData && priceListItem) {
      rowData.push({
        productLine,
        product: { ...bundleData, priceListItem },
        bagLineItem,
        priceListItem,
        optionGroups: []
        // flatMap(bundleData?.optionGroups, (og) => {
        //   const formated = map(og.options, (option) => {
        //     const priceListItem = filter(
        //       allPLIs,
        //       (pli) =>
        //         pli.productId == option.id &&
        //         (pli.parentProductId === bundleData.id || pli.parentId === bundleData.id) &&
        //         pli.productType === ProductType.CustomerBundleOption
        //     )?.[0];
        //     const product = allProducts.find((p) => p.id === option.id);
        //     return { product, priceListItem };
        //   }).filter((op) => !!op && op.product && op.priceListItem);
        //   return map(
        //     filter(formated, (op) => op.priceListItem.parentProductId === bundleData.id && !!op.product),
        //     (op) => ({
        //       ...op,
        //       options: filter(formated, (c) => c.priceListItem.parentProductId === op.product?.id)
        //     })
        //   );
        // })
      });
    }
  });

  // console.log({ rowData });

  return rowData.filter((e) => e.product && e.priceListItem);
};
