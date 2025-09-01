'use client';
import React, { useContext, useState } from 'react';

import { SettingOutlined, ShoppingOutlined } from '@ant-design/icons';
import { Badge, Button, Flex, GlobalToken, Tag, Tooltip, theme } from 'antd';
import { find, startCase } from 'lodash';
import Image from 'next/image';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { ThemeContext } from '@/contexts/ThemeContext';
import useCatalog from '@/hooks/useCatalog';
import { THEME } from '@/theme';
import { ISubscriptionPLI } from '@/types/setup/priceListItem';
import { IProduct, ProductModelType, ProductType } from '@/types/setup/product';
import { formatCurrency } from '@/utils/currency';

import { mapProdTypeColor } from '../helper';

const StyledTag = styled(Tag)`
  width: 25px;
  height: 25px;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const StyledRibbonText = styled(Text)`
  color: ${(props) => props.theme.antd.colorTextBtn};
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

const CommonPriceAndProdFamily: React.FC<{ prod: IProduct; pli?: ISubscriptionPLI; token: GlobalToken }> = ({
  pli,
  prod,
  token
}) => (
  <Flex className="justify-between">
    <Tag style={{ borderColor: token.colorPrimary, color: token.colorPrimary, maxWidth: '60%' }}>
      {pli ? (
        <Flex className="w-full" gap={2}>
          <Tooltip color="black" title={`Price Method - ${startCase(pli.priceMethod)}`}>
            <div className="text-ellipsis overflow-hidden">{startCase(pli.priceMethod)}</div>
          </Tooltip>
          |
          <Tooltip color="black" title={`Selling Frequency - ${startCase(pli.priceMethod)}`}>
            <div className="text-ellipsis overflow-hidden">{startCase(pli.sellingFrequency)}</div>
          </Tooltip>
        </Flex>
      ) : (
        'No PLI'
      )}
    </Tag>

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
const CommonActionButton: React.FC<{ prod: any; onClick?: (act: string, prod: IProduct) => any }> = ({
  prod,
  onClick
}) => {
  const { bagData, addProdsToBag, setConfigedLineItem, setConfigedFeatureX, setConfigedProduct } = useCatalog();
  const [loading, setLoading] = useState(false);

  const isAddBagType =
    prod.priceListItem.productType === ProductType.Feature.toLowerCase() ||
    prod.priceListItem.productType === ProductType.Standalone.toLowerCase() ||
    prod.priceListItem.productType === ProductType.Kit.toLowerCase() ||
    prod.priceListItem.productType === ProductType.SalesItem.toLowerCase();

  const existingLineItem = find(bagData?.bagItems, (item) => item.productId === prod.id);

  const handleClickAction = async () => {
    if (!existingLineItem && isAddBagType) {
      setLoading(true);
      const lineItems = await addProdsToBag([prod]);
      if (lineItems) {
        setConfigedLineItem(lineItems[0]);
      }
      setLoading(false);
    } else if (!isAddBagType) {
      if (prod.priceListItem.productType === ProductType.FeatureX.toLowerCase()) setConfigedFeatureX(prod);
      if (
        prod.priceListItem.productType === ProductType.Bundle.toLowerCase() ||
        prod.priceListItem.productType.toLowerCase() === ProductType.CustomerBundle.toLowerCase()
      )
        setConfigedProduct(prod);
      if (prod.priceListItem.productType === ProductType.CustomerBundle.toLowerCase()) setConfigedProduct(prod);
    }
  };

  const handleQuoteAddClick = () => {
    onClick?.('add', prod);
  };

  return (
    <Tooltip color="black" title={isAddBagType ? 'Add to bag' : 'Config'}>
      <Badge count={existingLineItem?.quantity}>
        <Button
          loading={loading}
          type="primary"
          shape="circle"
          icon={
            isAddBagType ? <ShoppingOutlined style={{ fontSize: 16 }} /> : <SettingOutlined style={{ fontSize: 16 }} />
          }
          onClick={
            prod.priceListItem.productType === (ProductType.Kit.toLowerCase() || ProductType.SalesItem.toLowerCase())
              ? handleQuoteAddClick
              : handleClickAction
          }
        />
      </Badge>
    </Tooltip>
  );
};

type Props = {
  prod: IProduct & { priceListItem?: ISubscriptionPLI };
  currencyCode?: string;
  // eslint-disable-next-line
  onClickAction?: (act: string, prod: IProduct) => any;
};

export const CatalogProdCard: React.FC<Props> = ({ prod, currencyCode, onClickAction }) => {
  const { token } = theme.useToken();
  const { theme: themeType } = useContext(ThemeContext);

  const prodData = prod.data as IProduct;
  const pli = prod?.child?.[0]?.data || prod?.child?.[0] || prod?.data?.priceListItems?.[0];
  return (
    <Badge.Ribbon
      text={<StyledRibbonText>{startCase(prodData.type)}</StyledRibbonText>}
      placement="start"
      color={mapProdTypeColor[prodData.type]}
      className="rounded-sm"
    >
      <Flex
        vertical
        className={`w-full h-[268px] border border-solid rounded-sm`}
        style={{
          boxShadow: themeType === THEME.DARK ? '0px 10px 20px 0px #FFFFFF0F' : '0px 10px 20px 0px #0000000F',
          borderColor: themeType === THEME.LIGHT ? '#F0F0F0' : '#434343'
        }}
      >
        <Flex
          className="w-full h-[130px] items-center justify-center relative rounded-t-sm"
          style={{ background: token.colorPrimaryBg }}
        >
          <Image
            src={themeType === THEME.LIGHT ? '/placeholders/item-img.png' : '/placeholders/item-img-dark.png'}
            alt={prodData.name}
            width={112}
            height={112}
            objectFit="cover"
          />
          <div className="absolute left-3 bottom-[6px]">
            <CommonTags prod={prodData} />
          </div>
        </Flex>

        <Flex vertical className="flex-1 p-3 pt-1 gap-2">
          <CommonPriceAndProdFamily prod={prodData} token={token} pli={pli} />

          <Tooltip title={prodData.name}>
            <Text ellipsis>{prodData.name}</Text>
          </Tooltip>
          <Text level={1} style={{ color: token.colorTextDescription }}>
            {prodData.productCode}
          </Text>
          <Flex className="justify-between">
            <Flex
              className="px-2 rounded-lg items-center"
              style={{ color: token.colorPrimary, background: token.colorPrimaryBg }}
            >
              {pli?.listPrice && (
                <Text level={4} style={{ color: token.colorPrimary }}>
                  {formatCurrency(pli.listPrice, currencyCode)}
                </Text>
              )}
            </Flex>
            <CommonActionButton prod={prod} onClick={onClickAction} />
          </Flex>
        </Flex>
      </Flex>
    </Badge.Ribbon>
  );
};

export const CatalogListProdCard: React.FC<Props> = ({ prod, currencyCode }) => {
  const { token } = theme.useToken();

  const prodData = prod.data as IProduct;
  const pli = prod?.child?.[0]?.data || prod?.child?.[0] || prod?.data?.priceListItems?.[0];
  return (
    <Flex
      className="items-center w-full gap-3 py-2 px-3 border border-solid shadow-md rounded-lg"
      style={{ background: token.colorBgBase, borderColor: token.colorBorderSecondary }}
    >
      {/* <Image src={'/placeholders/item-img.png'} alt={prodData.name} width={32} height={32} objectFit="cover" /> */}
      <Flex flex={1} vertical gap={4} style={{ width: 'calc(100% - 48px' }}>
        <Text>{prodData.name}</Text>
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
          <CommonActionButton prod={prod} />
        </Flex>
      </Flex>
    </Flex>
  );
};
