'use client';
import React, { useEffect, useRef, useState } from 'react';

import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  PlusOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { ColDef, GridApi, ICellRendererParams } from 'ag-grid-community';
import { Badge, Button, Checkbox, Flex, Popover, Tag, theme, Tooltip } from 'antd';
import { differenceBy, each, find, isEmpty, map, size, uniqBy } from 'lodash';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';

import { renderCurrencyValue } from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import FeatureXModalForm from '@/components/setup/product/FeatureXModalForm';
import CommonMatrixTable from '@/components/setup/product/matrix/CommonMatrixTable';
import { ApiPathNames } from '@/constants/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import useCatalog from '@/hooks/useCatalog';
import { useGetSetupObjectQuery } from '@/redux/actions';
import priceListItemAPI from '@/redux/actions/setup/priceListItemAPI';
import { ILineItem } from '@/types/catalog';
import { Mode } from '@/types/modal';
import { IPriceListItem } from '@/types/setup/priceListItem';
import { IProduct, ProductType } from '@/types/setup/product';
import { formatCurrency, getRandomCurrencyCode } from '@/utils/currency';

import AttributesConfigModal from '../modal/AttributesConfigModal';

const CenteredCell = styled(Flex)`
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  gap: 0;
`;

type RowDataFormat = {
  product: IProduct;
  features: { product: IProduct; priceListItem: IPriceListItem }[];
  addonsFeatures: { product: IProduct; priceListItem: IPriceListItem }[];
  defaultFeatures: { product: IProduct; priceListItem: IPriceListItem }[];
  priceListItem: IPriceListItem;
  attributeGroupMaps?: any[];
};

type Props = {
  type: 'FeatureX' | 'AgentX';
  readOnly?: boolean;
  productId: string;
  // eslint-disable-next-line no-unused-vars
  onAddSuccess?: (addedLineItems: ILineItem[], data: RowDataFormat) => any;
  // eslint-disable-next-line no-unused-vars
  onViewProduct?: (productId: string) => void;
};

const FeatureXAgentXTable: React.FC<Props> = ({ readOnly, productId, onAddSuccess, onViewProduct, type }) => {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { token } = theme.useToken();
  const currencyCode = getRandomCurrencyCode();
  const gridApiRef = useRef<GridApi | null>(null);
  const { bagData, addProdsToBag, refetchBagData, repriceLineItems } = useCatalog();
  const [openFeatureXModal, setOpenFeatureXModal] = useState<IProduct>();
  const [colDefs, setColDefs] = useState<ColDef[]>([]);
  const [rowData, setRowData] = useState<any[]>([]);
  const [addingPliId, setAddingPliId] = useState<string>();
  const [allFeatures, setAllFeatures] = useState<
    { product: IProduct; priceListItem: IPriceListItem; isAddon?: boolean; isDefaultAddon?: boolean }[]
  >([]);
  const [featureOfferings, setFeatureOfferings] = useState<RowDataFormat[]>([]);
  const [featureXData, setFeatureXData] = useState<{ product: IProduct; priceListItem: IPriceListItem } | undefined>(
    undefined
  );
  const [isLoading, setIsLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [configedAttributeProduct, setConfigedAttributeProduct] = useState<
    { product: IProduct; priceListItem: IPriceListItem } | RowDataFormat
  >();
  const [featureAttributeConfig, setFeatureAttributeConfig] = useState<Record<string, any[]>>({});

  const featureOfferingsByFeatureXIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_by_featureXId}/${productId}` },
    { refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    (async () => {
      if (featureOfferingsByFeatureXIdQuery.data) {
        setIsLoading(true);
        const { priceListItem, featureOffering, ...featureXData } = featureOfferingsByFeatureXIdQuery.data;
        setFeatureXData({ product: featureXData, priceListItem });

        const _allFeatures: {
          product: IProduct;
          priceListItem: IPriceListItem;
          isAddon?: boolean;
          isDefaultAddon?: boolean;
        }[] = [];
        if (!isEmpty(featureOffering)) {
          const _featureOfferings = map(featureOffering, (fo) => {
            let { features, addonsFeatures, defaultFeatures, priceListItem, ...foProduct } = fo;

            features = map(features, (f) => ({ product: f, priceListItem: f.priceListItem }));
            addonsFeatures = map(addonsFeatures, (f) => ({
              product: f,
              priceListItem: f.priceListItem,
              isAddon: true
            }));
            defaultFeatures = map(defaultFeatures, (f) => ({
              product: f,
              priceListItem: f.priceListItem,
              isDefaultAddon: true
            }));

            _allFeatures.push(...addonsFeatures, ...defaultFeatures, ...features);
            return {
              product: foProduct,
              features,
              priceListItem,
              addonsFeatures,
              defaultFeatures
            };
          });

          setFeatureOfferings(_featureOfferings);
        } else {
          if (!isEmpty(featureOfferings)) setFeatureOfferings([]);
          const featureAssocs = featureOfferingsByFeatureXIdQuery.data;
          if (featureAssocs) {
            const { features, addonsFeatures, defaultFeatures } = featureAssocs;
            // console.log({ features, addonsFeatures, defaultFeatures });
            if (!isEmpty(features)) {
              const feturePLIs = await dispatch(
                priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({
                  productIds: features?.map((f: IProduct) => f.id)
                })
              );
              // console.log({ feturePLIs });

              each(features, (f) => {
                const pli = find(feturePLIs?.data, { productId: f.id });
                const isAddon = addonsFeatures.some((_f: IProduct) => f.id === _f.id);
                const isDefaultAddon = defaultFeatures.some((_f: IProduct) => f.id === _f.id);
                _allFeatures.push({
                  product: f,
                  priceListItem: pli,
                  isAddon,
                  isDefaultAddon
                });
              });
            }
          }
        }
        const uniqFeatures = uniqBy(_allFeatures, 'product.id');
        setAllFeatures(uniqFeatures);
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featureOfferingsByFeatureXIdQuery, dispatch]);

  const createCol = (
    product: IProduct,
    priceListItem: IPriceListItem,
    features: {
      product: IProduct;
      priceListItem: IPriceListItem;
      isAddon?: boolean;
      isDefaultAddon?: boolean;
    }[],
    onAdd: () => void,
    type: 'FeatureX' | 'AgentX'
  ) => {
    const lineItems = bagData?.lineItems;
    const addedLineItem = lineItems?.find((item) => item.productId === product.id);

    return {
      field: priceListItem.id,
      headerName: priceListItem.name,
      headerComponent: () => {
        const isCurrencyFormat = true;

        return (
          <CenteredCell vertical gap={4}>
            <Flex className="gap-2 items-center">
              <Text level={2} wrapText>
                {priceListItem.productName}
              </Text>
              <Popover
                content={
                  <div className="w-[600px] h-[500px]">
                    <CommonMatrixTable priceListItem={priceListItem} />
                  </div>
                }
              >
                <CenteredCell
                  className="rounded-full size-[20px] text-[12px] cursor-pointer"
                  style={{ color: token.orange6, border: `2px solid ${token.orange6}` }}
                >
                  M
                </CenteredCell>
              </Popover>
            </Flex>
            <Flex align="center" gap={4}>
              {isCurrencyFormat ? (
                renderCurrencyValue(priceListItem.listPrice, currencyCode, token)
              ) : (
                <span>{formatCurrency(priceListItem.listPrice, currencyCode)}</span>
              )}
              <Text level={3}> / {priceListItem.sellingFrequency}</Text>
            </Flex>
          </CenteredCell>
        );
      },
      cellRenderer: (params: ICellRendererParams) => {
        const data = params.data;
        const feature = find(features, (f) => f.product.id === data.product?.id);
        const isFeature = !feature?.isAddon && !feature?.isDefaultAddon;
        const isAddonFeature = feature?.isAddon;
        const isDefaultFeature = feature?.isDefaultAddon;
        // isActionRow --> last row of table show action configure
        const isAnyProductAdded = lineItems?.some((item) => item.productId === product.id);
        const isFeatureX = featureXData?.product.id === product.id;

        if (data.isActionRow) {
          const isAddToBagDisabled = !product.hasattributes && (isAnyProductAdded || !!addedLineItem);
          return (
            <CenteredCell gap={8}>
              <Badge count={addedLineItem?.quantity} offset={[12, 12]}>
                <Button
                  type="primary"
                  disabled={isAddToBagDisabled}
                  icon={product.hasattributes ? <SettingOutlined /> : <PlusOutlined />}
                  loading={addingPliId === priceListItem.id}
                  onClick={onAdd}
                >
                  {product.hasattributes ? 'Configure' : readOnly ? 'View' : 'Add to Bag'}
                </Button>
              </Badge>
              {isFeatureX && type === 'FeatureX' && (
                <Tooltip title="Feature">
                  <Button
                    size="small"
                    type="default"
                    icon={<PlusOutlined className="text-[12px]" />}
                    onClick={() => setOpenFeatureXModal(product)}
                    className="size-[18px] rounded-full ml-[18px]"
                  />
                </Tooltip>
              )}
            </CenteredCell>
          );
        } else if (!data.isTitleRow) {
          const cellRender = () => {
            if (isDefaultFeature) {
              return (
                <>
                  <CheckCircleOutlined style={{ color: token.colorSuccess }} />
                  <Tooltip title="Default Add-on">
                    <Tag color="cyan-inverse">D</Tag>
                  </Tooltip>
                </>
              );
            } else if (isAddonFeature) {
              return (
                <>
                  <Checkbox
                    checked={params.data[`${product.id}_checked`]}
                    disabled={readOnly || isAnyProductAdded}
                    onChange={(e) => {
                      params.node.setData({ ...params.data, [`${product.id}_checked`]: e.target.checked });
                    }}
                  />
                  <Tooltip title="Add-on">
                    <Tag color="gold-inverse">A</Tag>
                  </Tooltip>
                </>
              );
            } else if (isFeature) {
              return <CheckCircleOutlined style={{ color: token.colorSuccess }} />;
            } else {
              return <CloseCircleOutlined style={{ color: token.colorError }} />;
            }
          };
          return <CenteredCell gap={12}>{cellRender()}</CenteredCell>;
        }
      }
    };
  };

  useEffect(() => {
    if (!featureXData) return;
    const cols: ColDef[] = [
      {
        field: 'name',
        minWidth: 200,
        headerName: '',
        pinned: 'left',
        cellRenderer: (params: ICellRendererParams) => {
          return (
            <Flex className="size-full items-center justify-between">
              {params.value && (
                <Tag color="blue" className="text-xs">
                  {params.value}
                </Tag>
              )}
              <span>
                {!params.data.isActionRow && !params.data.isTitleRow && !readOnly && (
                  <Tooltip title="Config Attribute">
                    <Button
                      type="text"
                      icon={<SettingOutlined className="text-[12px]" />}
                      onClick={() => setConfigedAttributeProduct(params.data)}
                      className="size-[20px] rounded-full p-[2px]"
                    />
                  </Tooltip>
                )}
                {!params.data.isActionRow && !params.data.isTitleRow && readOnly && (
                  <Tooltip title="View Product">
                    <Button
                      type="text"
                      icon={<EyeOutlined className="text-[12px]" />}
                      onClick={() => {
                        const productId = params.data?.product?.id;
                        if (!productId) {
                          console.warn('Product ID is missing for View Product action');
                          return;
                        }
                        if (onViewProduct) {
                          onViewProduct?.(productId);
                        } else {
                          console.warn('onViewProduct prop is not provided, falling back to catalog navigation');
                          window.open(`${pathname.replace(productId, params.data.product.id)}`);
                        }
                      }}
                      className="size-[20px] rounded-full p-[2px]"
                    />
                  </Tooltip>
                )}
              </span>
            </Flex>
          );
        }
      }
    ];
    if (isEmpty(featureOfferings)) {
      cols.push(createCol(featureXData!.product, featureXData!.priceListItem, allFeatures, handleFeatureXAction, type));
    } else {
      each(featureOfferings, (fo) => {
        let { product, priceListItem, features, addonsFeatures, defaultFeatures } = fo;
        features = map(features, (f) => ({
          ...f,
          isAddon: addonsFeatures.some((_f) => _f.product.id === f.product.id),
          isDefaultAddon: defaultFeatures.some((_f) => _f.product.id === f.product.id)
        }));
        cols.push(createCol(product, priceListItem, features, () => handleFeatureOfferingAction(fo), type));
      });
    }
    setColDefs(cols);
    // config rowData for table
    const _rows = [];
    // console.log({ allFeatures });
    if (!isEmpty(allFeatures)) {
      each(allFeatures, (feature) => {
        if (feature.product.name.toLowerCase().includes(searchText.toLowerCase())) {
          _rows.push({ ...feature, name: feature.product.name, config: '' });
        }
      });
    }

    if (!readOnly) {
      _rows.push({ isActionRow: true });
    }
    if (!isEmpty(_rows)) setRowData(_rows);
    else setRowData([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFeatures, bagData, searchText, featureXData, readOnly, onViewProduct]);

  const handleFeatureXAction = async () => {
    const addProdsToBagSuccess = await handleAddFeatureX();

    if (featureXData?.product.hasattributes && addProdsToBagSuccess) {
      setConfigedAttributeProduct(featureXData);
    }
  };

  const handleAddFeatureX = async () => {
    if (featureXData && gridApiRef.current) {
      const { product: parentProduct, priceListItem: parentPriceListItem } = featureXData;

      const selectedAddons: { product: IProduct; priceListItem: IPriceListItem }[] = [];
      gridApiRef.current?.forEachNode((node: any) => {
        // if (node.data.isAddon && node.data[`${foProduct.id}_checked`]) {
        if (node.data[`${parentProduct.id}_checked`]) {
          selectedAddons.push(node.data);
        }
      });
      setAddingPliId(parentPriceListItem.id);
      const nonAddOnFtrs = allFeatures.filter((feat) => !feat.isAddon);
      const addedProducts: { product: IProduct; priceListItem: IPriceListItem; attributeGroupMaps?: any[] }[] = [
        // featureX
        { ...featureXData, attributeGroupMaps: featureAttributeConfig[parentProduct.id] },
        // features
        ...nonAddOnFtrs.concat(selectedAddons).map((feat) => ({
          product: { ...feat.product, parentProductId: parentProduct.id, mainParentId: parentProduct.id },
          priceListItem: feat.priceListItem,
          attributeGroupMaps: featureAttributeConfig[feat.product.id]
        }))
      ];
      if (!bagData) {
        refetchBagData();
      } else {
        const lineItems = await addProdsToBag(addedProducts);
        const addProdsToBagSuccess = lineItems && lineItems.length > 0;
        setAddingPliId(undefined);

        return addProdsToBagSuccess;
      }
    }
  };

  const handleFeatureOfferingAction = async (params: RowDataFormat) => {
    const addProdsToBagSuccess = await handleAddFO(params);

    if (params.product.hasattributes && addProdsToBagSuccess) {
      setConfigedAttributeProduct(params);
    }
  };

  const handleAddFO = async (params: RowDataFormat) => {
    if (featureXData && gridApiRef.current) {
      const { product: foProduct, priceListItem, features, addonsFeatures, defaultFeatures } = params;
      const selectedAddons: { product: IProduct; priceListItem: IPriceListItem }[] = [];
      gridApiRef.current?.forEachNode((node: any) => {
        // if (node.data.isAddon && node.data[`${foProduct.id}_checked`]) {
        if (node.data[`${foProduct.id}_checked`]) {
          selectedAddons.push(node.data);
        }
      });
      setAddingPliId(priceListItem.id);
      const nonAddOnFtrs = differenceBy(features, addonsFeatures, 'product.id');
      // eslint-disable-next-line no-unused-vars
      const addedFeatures = map(features, (feat) => ({
        product: {
          ...feat.product,
          parentProductId: foProduct.id,
          mainParentId: featureXData.product.id,
          addOn: [...addonsFeatures, ...defaultFeatures].some((addon) => addon.product.id === feat.product.id)
        },
        priceListItem: feat.priceListItem,
        attributeGroupMaps: featureAttributeConfig[feat.product.id]
      }));

      const addedProducts: { product: IProduct; priceListItem: IPriceListItem; attributeGroupMaps?: any[] }[] = [
        featureXData,
        {
          product: { ...foProduct, parentProductId: featureXData.product.id, mainParentId: featureXData.product.id },
          priceListItem
        },
        ...nonAddOnFtrs.concat(defaultFeatures, selectedAddons).map((f) => ({
          product: { ...f.product, parentProductId: foProduct.id, mainParentId: featureXData.product.id },
          priceListItem: f.priceListItem,
          attributeGroupMaps: featureAttributeConfig[f.product.id]
        }))
      ];
      if (!bagData) {
        refetchBagData();
      } else {
        const lineItems = await addProdsToBag(addedProducts);
        const addProdsToBagSuccess = lineItems && lineItems.length > 0;
        if (addProdsToBagSuccess) {
          onAddSuccess?.(lineItems, params);
        }
        setAddingPliId(undefined);

        return addProdsToBagSuccess;
      }
    }
  };

  const handleSaveOptionAttribute = (attributeGroupMaps: any[]) => {
    if (configedAttributeProduct) {
      const productType = configedAttributeProduct.priceListItem.productType;
      if (productType === ProductType.Feature.toLowerCase()) {
        setFeatureAttributeConfig((prev) => {
          return { ...prev, [configedAttributeProduct.product.id]: attributeGroupMaps };
        });
      } else if (productType === ProductType.FeatureOffering) {
        const lineItem = find(bagData?.lineItems, (item) => item.productId === configedAttributeProduct.product.id);
        if (lineItem) {
          repriceLineItems({ lineItems: [{ ...lineItem, attributeGroupMaps }] });
        }
      }
    }
  };

  const handleCloseConfigOption = () => {
    setConfigedAttributeProduct(undefined);
  };

  const handleProductModalClose = () => {
    setOpenFeatureXModal(undefined);
    featureOfferingsByFeatureXIdQuery.refetch();
  };

  return isLoading || featureOfferingsByFeatureXIdQuery.isFetching ? (
    <Loading />
  ) : isEmpty(allFeatures) ? (
    <Empty />
  ) : (
    <>
      {configedAttributeProduct && (
        <AttributesConfigModal
          configedProduct={configedAttributeProduct}
          attributeGroupMaps={featureAttributeConfig[configedAttributeProduct.product.id]}
          onSave={handleSaveOptionAttribute}
          onCloseModal={handleCloseConfigOption}
        />
      )}
      {openFeatureXModal && (
        <FeatureXModalForm
          product={null}
          mode={Mode.Create}
          parent={openFeatureXModal}
          onClose={handleProductModalClose}
          // onRefetch={() => featureOfferingsByFeatureXIdQuery.refetch()}
        />
      )}
      <Table
        table={{
          rowData,
          columnDefs: colDefs,
          headerHeight: 76,
          floatingHeader: true,
          tableBodyMaxHeight: 'calc(100vh - 240px)',
          getRowHeight: (params: any) => (params.data?.isTitleRow ? 32 : null),
          defaultColDef: {
            flex: size(featureOfferings) > 4 ? 0 : 1,
            valueFormatter: undefined,
            cellStyle: (params: any) => {
              if (params.data?.isTitleRow) {
                return { backgroundColor: token.colorPrimaryBg, color: token.colorPrimary, fontSize: 14 };
              }
              return null;
            }
          },
          onGridReady: (params) => {
            gridApiRef.current = params.api;
          }
        }}
        tableActionsProps={{
          hiddenDropdown: true,
          onSearchValueChange: setSearchText
        }}
      />
    </>
  );
};

export default FeatureXAgentXTable;
