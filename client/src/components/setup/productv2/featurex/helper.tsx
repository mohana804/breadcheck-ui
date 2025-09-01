import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { ICellRendererParams } from 'ag-grid-community';
import { Badge, Button, Checkbox, Flex, GlobalToken, Popover, Tag, Tooltip } from 'antd';
import { find } from 'lodash';

import { Text } from '@/components/custom/Typography';
import { ILineItem } from '@/types/catalog';
import { IPriceListItem } from '@/types/setup';
import { formatCurrency } from '@/utils/currency';

import { FeatureOfferingCol } from './FeatureXTable';
import CommonMatrixTable from '../../product/matrix/CommonMatrixTable';
import { featureOfferingPlaceholder, featurePlaceholder } from '../constants';
import { Product } from '../type/product.type';

export const generateFeatureXTablePlaceholder = (num: number) => {
  const featureOfferings = Array.from({ length: num }, (_, i) => {
    const isAddon = i == 1 || i == 2;
    const isDefaultAddon = i == 2;
    return {
      ...featureOfferingPlaceholder,
      product: { ...featureOfferingPlaceholder.product, id: `FO-EXAMPLE-${i}_ID`, name: `Offer example ${i + 1}` },
      priceListItem: { ...featureOfferingPlaceholder.priceLstItem, id: `FO-PLI-EXAMPLE-${i}_ID`, price: 100 * i },
      features: Array.from({ length: 3 }, (_, j) => ({
        ...featurePlaceholder,
        product: { ...featurePlaceholder.product, id: `FO-PRODUCT-EXAMPLE-${j}_ID`, name: `Feature example ${j + 1}` },
        isDefaultAddon,
        isAddon
      }))
    };
  });

  return featureOfferings;
};

export const generateFeatureXCol = (params: {
  product: Product;
  priceListItem: IPriceListItem;
  features: {
    product: Product;
    priceListItem: IPriceListItem;
    isAddon: boolean;
    isDefaultAddon: boolean;
  }[];
  bagLineItems: ILineItem[];
  readOnly?: boolean;
  token: GlobalToken;
  index: number;
  onAdd: () => void;
  onEdit: (fo: FeatureOfferingCol) => void; // eslint-disable-line
  onDelete: (fo: FeatureOfferingCol) => void; // eslint-disable-line
}) => {
  const { token, index, readOnly, product, priceListItem, features, bagLineItems, onAdd, onEdit, onDelete } = params;
  const addedLineItem = bagLineItems.find((item) => item.productId === product.id);
  const tagBackgroundColor: Record<number, string> = {
    0: 'linear-gradient(60deg, #FF3D57 13.4%, #FFA6B2 86.6%)',
    1: 'linear-gradient(60deg, #FA8C16 13.4%, #FFC53D 86.6%)',
    2: 'linear-gradient(60deg, #6161FF 13.4%, #91CAFF 86.6%)'
  };

  return {
    field: priceListItem.id,
    headerName: priceListItem.name,
    headerComponent: () => (
      <Flex vertical gap={12} className="size-full items-center justify-center">
        <Flex className="items-center">
          <Text level={2} wrapText>
            {product.name}
          </Text>

          <Popover
            content={
              <div className="w-[600px] h-[500px]">
                <CommonMatrixTable priceListItem={priceListItem} />
              </div>
            }
            className="ml-2 mr-1"
          >
            <Flex
              className="rounded-full size-[20px] text-[12px] cursor-pointer items-center justify-center"
              style={{ color: token.orange6, border: `2px solid ${token.orange6}` }}
            >
              M
            </Flex>
          </Popover>

          {!readOnly && (
            <Button icon={<EditOutlined />} type="text" onClick={() => onEdit({ product, priceListItem, features })} />
          )}

          {!readOnly && (
            <Button
              icon={<DeleteOutlined />}
              type="text"
              onClick={() => onDelete({ product, priceListItem, features })}
            />
          )}
        </Flex>
        <Flex
          className="items-end gap-1 px-8 py-3 rounded-full bg-lime-50"
          style={{ background: tagBackgroundColor[index], color: 'white' }}
        >
          <Text strong className="text-[24px] leading-[20px]">
            {formatCurrency(priceListItem.listPrice, priceListItem.currencyIsoCode)}
          </Text>
          <Text className="leading-[14px]">/</Text>
          <Text className="font-light leading-[14px]">{priceListItem.sellingFrequency}</Text>
        </Flex>
      </Flex>
    ),
    cellRenderer: (params: ICellRendererParams) => {
      const data = params.data;
      const feature = find(features, (f) => f.product.id === data.product?.id);
      const isFeature = !feature?.isAddon && !feature?.isDefaultAddon;
      const isAddonFeature = feature?.isAddon;
      const isDefaultFeature = feature?.isDefaultAddon;

      // isActionRow --> last row of table show action configure
      const isAnyProductAdded = bagLineItems.some((item) => item.productId === product.id);
      if (data.isActionRow) {
        const isAddToBagDisabled = !product.hasattributes && (isAnyProductAdded || !!addedLineItem);
        return (
          <Flex className="justify-center items-center">
            <Badge count={addedLineItem?.quantity} offset={[12, 12]}>
              <Button
                type="primary"
                disabled={isAddToBagDisabled}
                icon={product.hasattributes ? <SettingOutlined /> : <PlusOutlined />}
                onClick={onAdd}
              >
                {product.hasattributes ? 'Configure' : 'Add to Bag'}
              </Button>
            </Badge>
          </Flex>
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
                  // Disable if readOnly or a product is already added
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
        return (
          <Flex className="size-full items-center justify-center" gap={12}>
            {cellRender()}
          </Flex>
        );
      }
    }
  };
};
