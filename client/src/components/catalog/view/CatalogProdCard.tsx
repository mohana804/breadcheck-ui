'use client';
import React, { useContext, useEffect, useState } from 'react';

import { CheckCircleFilled, CloseCircleFilled, SettingOutlined, ShoppingOutlined } from '@ant-design/icons';
import { Badge, Button, Flex, GlobalToken, Tag, Tooltip, theme } from 'antd';
import { filter, find, flatMap, isEmpty, map, startCase, uniqBy } from 'lodash';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { ThemeContext } from '@/contexts/ThemeContext';
import useCatalog from '@/hooks/useCatalog';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import priceListItemAPI from '@/redux/actions/setup/priceListItemAPI';
import setupAPI from '@/redux/actions/setupAPI';
import { THEME } from '@/theme';
import { IPriceListItem } from '@/types/setup/priceListItem';
import { IProduct, ProductModelType, ProductType } from '@/types/setup/product';
import { formatCurrency } from '@/utils/currency';

import { mapProdTypeColor } from '../helper';
import { DataFormat } from '../modal/BundleConfigModal';

const StyledTag = styled(Tag)`
  width: 25px;
  height: 25px;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const CommonTags: React.FC<{ prod: IProduct }> = ({ prod }) => (
  <div>
    {prod.model === ProductModelType.Subscription ? (
      <Tooltip color="black" title="Subscription">
        <StyledTag color="purple">S</StyledTag>
      </Tooltip>
    ) : (
      <Tooltip color="black" title="Consumption">
        <StyledTag color="magenta">C</StyledTag>
      </Tooltip>
    )}
    {prod.hasattributes && (
      <Tooltip color="black" title="Attribute">
        <StyledTag color="gold">A</StyledTag>
      </Tooltip>
    )}
    {prod.hasattributes && (
      <Tooltip color="black" title="Feature Group">
        <StyledTag color="green">F</StyledTag>
      </Tooltip>
    )}
  </div>
);

const CommonPriceAndProdFamily: React.FC<{ prod: IProduct; pli?: IPriceListItem; token: GlobalToken }> = ({
  pli,
  prod,
  token
}) => (
  <Flex className="justify-between">
    {pli && (
      <Tag style={{ borderColor: token.colorPrimary, color: token.colorPrimary, maxWidth: '60%' }}>
        <Flex className="w-full" gap={2}>
          <Tooltip color="black" title={`Price Method - ${startCase(pli.priceMethod)}`}>
            <div className="text-ellipsis overflow-hidden">{startCase(pli.priceMethod)}</div>
          </Tooltip>
          |
          <Tooltip color="black" title={`Selling Frequency - ${startCase(pli.priceMethod)}`}>
            <div className="text-ellipsis overflow-hidden">{startCase(pli.sellingFrequency)}</div>
          </Tooltip>
        </Flex>
      </Tag>
    )}

    {prod.productFamily && (
      <Tooltip color="black" title={prod.productFamily} style={{ borderColor: token.colorBorder }}>
        <Tag className="mr-0 max-w-[40%]">
          <div className="text-ellipsis overflow-hidden">{prod.productFamily}</div>
        </Tag>
      </Tooltip>
    )}
  </Flex>
);

// eslint-disable-next-line
const CommonActionButton: React.FC<{
  prod: { product: IProduct; priceListItem: IPriceListItem };
  disableAdd: boolean;
  isShowBtnIcon?: boolean;
  onClick?: (act: string, prod: { product: IProduct; priceListItem: IPriceListItem }) => any; //eslint-disable-line no-unused-vars
}> = ({ prod, disableAdd, isShowBtnIcon = true, onClick }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { bagData, addProdsToBag, setConfigedLineItem, setConfigedFeatureX, setConfigedProduct } = useCatalog();
  const [loading, setLoading] = useState(false);

  const productType = prod.priceListItem.productType.toLowerCase();
  const isAddBagType =
    productType === ProductType.Feature.toLowerCase() ||
    (productType === ProductType.Standalone.toLowerCase() && !prod.product.hasattributes);

  const existingLineItem = find(bagData?.bagItems, (item) => item.productId === prod.product.id);

  const handleClickAction = async () => {
    if (!existingLineItem) {
      if (isAddBagType) {
        setLoading(true);
        const lineItems = await addProdsToBag([{ product: prod.product, priceListItem: prod.priceListItem }]);
        if (lineItems) {
          setConfigedLineItem(lineItems[0]);
        }
        setLoading(false);
      } else {
        if (productType === ProductType.FeatureX.toLowerCase()) setConfigedFeatureX(prod.product);
        if (
          //productType === ProductType.Bundle.toLowerCase() ||
          productType === ProductType.CustomerBundle.toLowerCase() ||
          productType === ProductType.Standalone.toLowerCase()
        ) {
          const lineItems = await addProdsToBag([{ product: prod.product, priceListItem: prod.priceListItem }]);
          if (lineItems) setConfigedLineItem(lineItems[0]);
        }
        if (productType === ProductType.Bundle.toLowerCase()) {
          const templatesByProductIdQuery: any = await dispatch(
            setupAPI.endpoints.getSetupObject.initiate({
              pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${prod.product.id}`
            })
          );

          const groupTemplateAssociationsQuery: any = await dispatch(
            setupAPI.endpoints.getSetupObject.initiate({
              pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${templatesByProductIdQuery.data?.[0].id}`
            })
          );

          const bundlePriceListItemQuery: any = await dispatch(
            priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({
              productIds: [prod.product.id]
            })
          );

          const allOptionIds: string[] = [];
          const ogTemplateIds = map(groupTemplateAssociationsQuery.data.optionGroups, (og) => {
            allOptionIds.push(...map(og.options, (op) => op.id));
            return og.groupTemplateId;
          });

          const promises = ogTemplateIds.map(async (id) => {
            const response: any = await dispatch(
              setupAPI.endpoints.getSetupObject.initiate({
                pathName: ApiPathNames.Setup.groupProperties_by_groupTemplate + `/${id}`
              })
            );

            return response.data;
          });

          const optionPLIsQuery: any = await dispatch(
            priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({ productIds: allOptionIds })
          );
          let ogPropertiesResponse = await Promise.all(promises);
          ogPropertiesResponse = filter(ogPropertiesResponse, (resData) => !isEmpty(resData));
          let _data: DataFormat = {
            template: templatesByProductIdQuery.data[0],
            product: templatesByProductIdQuery.data[0].product,
            priceListItem: bundlePriceListItemQuery.data?.[0],
            optionGroups: map(ogPropertiesResponse, (resData) => {
              const properties = resData[0];
              const ogAssociation = find(
                groupTemplateAssociationsQuery.data.optionGroups,
                (og) => og.groupTemplateId === properties.groupTemplate.id
              );
              const options = map(ogAssociation.options, (op) => {
                const priceListItem = find(optionPLIsQuery.data, (pli) => pli.productId === op.id);
                return { product: op, priceListItem };
              });

              return { template: properties.groupTemplate, options, properties: properties };
            })
          };
          const optionsPayload = uniqBy(
            flatMap(
              filter(uniqBy(_data.optionGroups, 'template.id'), (og) => !isEmpty(og.options)),
              (og) =>
                map(og.options, (op) => ({
                  product: {
                    ...op.product,
                    parentProductId: prod.product.id,
                    mainParentId: prod.product.id
                  },
                  priceListItem: op.priceListItem
                }))
            ),
            'product.id'
          );
          const mainProductPayload = {
            product: {
              ...prod.product,
              mainParentId: prod.product.id
            },
            priceListItem: prod.priceListItem
          };
          const payload = [...optionsPayload, mainProductPayload];
          await addProdsToBag(payload);
        }

        if (productType === ProductType.CustomerBundle.toLowerCase()) setConfigedProduct(prod);
      }
    }
  };

  const handleQuoteAddClick = () => {
    onClick?.('add', prod);
  };

  return (
    <>
      {isShowBtnIcon ? (
        <Tooltip color="black" title={isAddBagType ? 'Add to bag' : 'Config'}>
          <Badge count={existingLineItem?.quantity}>
            <Button
              loading={loading}
              type="primary"
              shape="circle"
              icon={
                isAddBagType ? (
                  <ShoppingOutlined style={{ fontSize: 16 }} />
                ) : (
                  <SettingOutlined style={{ fontSize: 16 }} />
                )
              }
              onClick={
                prod.priceListItem.productType ===
                (ProductType.Kit.toLowerCase() || ProductType.SalesItem.toLowerCase())
                  ? handleQuoteAddClick
                  : handleClickAction
              }
            />
          </Badge>
        </Tooltip>
      ) : (
        <Flex gap={12}>
          <Button className="text-sm" onClick={() => router.push(`/dashboard/setup/product/${prod.product.id}`)}>
            View
          </Button>
          {!disableAdd && (
            <Badge count={existingLineItem?.quantity}>
              <Button
                loading={loading}
                type="primary"
                className="text-sm"
                disabled={!!existingLineItem}
                onClick={
                  prod.priceListItem.productType ===
                  (ProductType.Kit.toLowerCase() || ProductType.SalesItem.toLowerCase())
                    ? handleQuoteAddClick
                    : handleClickAction
                }
              >
                {isAddBagType ? (existingLineItem ? 'Added' : 'Add to bag') : 'Add to bag'}
              </Button>
            </Badge>
          )}
        </Flex>
      )}
    </>
  );
};

type Props = {
  readOnly?: boolean;
  prod: { product: IProduct; priceListItem: IPriceListItem };
  currencyCode?: string;
  // eslint-disable-next-line
  onClickAction?: (act: string, prod: { product: IProduct; priceListItem: IPriceListItem }) => any;
};

export const CatalogProdCard: React.FC<Props> = ({ prod, readOnly, currencyCode, onClickAction }) => {
  const { token } = theme.useToken();
  const { theme: themeType } = useContext(ThemeContext);
  const [currencyValue, setCurrencyValue] = useState<any>(null);
  const selectionsQuery: any = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (selectionsQuery.data &&  prod.priceListItem?.transactionUnit) {
      const findTransactionUnit = find(selectionsQuery.data?.[SelectionNames.Setup.Pli.Subs.transaction_unit], i => i.selectValue === prod.priceListItem.transactionUnit );
      if (findTransactionUnit?.displayName) {
        setCurrencyValue(findTransactionUnit.displayName);
      }
    } 
  }, [selectionsQuery.data,  prod.priceListItem]);

  const prodData = prod.product;
  const pli = prod.priceListItem;
  return (
    <Flex
      vertical
      className={`w-full h-[252px] border border-solid rounded-2xl p-4 justify-between items-end`}
      style={{
        boxShadow: themeType === THEME.DARK ? '0px 10px 20px 0px #FFFFFF0F' : '0px 10px 20px 0px #0000000F',
        borderColor: themeType === THEME.LIGHT ? '#F0F0F0' : '#434343'
      }}
    >
      <Flex vertical gap={12} className="w-full">
        <Flex vertical>
          <Tooltip title={`Name: ${prodData.name}`}>
            <Text ellipsis>{prodData.name}</Text>
          </Tooltip>
          <Tooltip title={`Code: ${prodData.name}`}>
            <Text level={1} style={{ color: token.colorTextDescription }}>
              {prodData.productCode}
            </Text>
          </Tooltip>
        </Flex>

        <Flex vertical>
          {pli?.listPrice && <Text level={4}>{formatCurrency(pli.listPrice, currencyCode, currencyValue)}</Text>}
          <Flex gap={4}>
            {prodData.model === ProductModelType.Consumption ? (
              <Tag color="purple">Consumption</Tag>
            ) : (
              <Tag color="magenta">Subscription</Tag>
            )}
            {prodData.type && <Tag color={mapProdTypeColor[prodData.type]}>{startCase(prodData.type)}</Tag>}
          </Flex>
        </Flex>

        <Flex vertical gap={8}>
          <Flex justify="space-between" align="center" gap={12}>
            {prodData.hasattributes ? (
              <CheckCircleFilled style={{ color: token.colorInfo, fontSize: '16px' }} />
            ) : (
              <CloseCircleFilled style={{ color: token.colorError, fontSize: '16px' }} />
            )}
            <Text className="flex-1">{prodData.hasattributes ? 'Has' : 'No'} Attributes</Text>
          </Flex>
          {/* {prodData.productFamily && (
            <Flex justify="space-between" align="center" gap={12}>
              <CheckCircleFilled style={{ color: token.colorInfo, fontSize: '16px' }} />
              <Text className="flex-1">{prodData.productFamily}</Text>
            </Flex>
          )} */}
          {(pli?.priceMethod || pli?.sellingFrequency) && (
            <Flex justify="space-between" align="center" gap={12}>
              <CheckCircleFilled style={{ color: token.colorInfo, fontSize: '16px' }} />
              <Text className="flex-1">
                {[pli.priceMethod, pli.sellingFrequency].filter((item) => !!item).join(' | ')}
              </Text>
            </Flex>
          )}
        </Flex>
      </Flex>

      <CommonActionButton prod={prod} isShowBtnIcon={false} onClick={onClickAction} disableAdd={!!readOnly} />
    </Flex>
  );
};

export const CatalogListProdCard: React.FC<Props> = ({ prod, readOnly, currencyCode }) => {
  const { token } = theme.useToken();

  const prodData = prod.product;
  const pli = prod.priceListItem;
  return (
    <Flex
      className="items-center w-full gap-3 py-2 px-3 border border-solid shadow-md rounded-lg"
      style={{ background: token.colorBgBase, borderColor: token.colorBorderSecondary }}
    >
      <Flex flex={1} vertical gap={4} style={{ width: 'calc(100% - 48px' }}>
        <Text className="w-full" ellipsis>
          {prodData.name}
        </Text>
        <CommonPriceAndProdFamily prod={prodData} pli={pli} token={token} />
        <Flex className="items-center justify-between">
          <CommonTags prod={prodData} />
          <Text level={1} style={{ color: token.colorTextDescription }}>
            {prodData.productCode}
          </Text>
        </Flex>
        <Flex className="items-center justify-between">
          {pli?.listPrice && (
            <Text style={{ color: token.colorPrimary }}>{formatCurrency(pli.listPrice, currencyCode)}</Text>
          )}
          <CommonActionButton prod={prod} disableAdd={!!readOnly} />
        </Flex>
      </Flex>
    </Flex>
  );
};
