import React, { useEffect, useState } from 'react';

import { Empty, Flex, Tabs, theme } from 'antd';
import { filter, find, isEmpty, map, startCase, uniqueId } from 'lodash';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { AdjustmentType } from '@/constants/app';
import { usePostPricingEngineApiMutation } from '@/redux/actions';
import { ICatalog } from '@/types/catalog';
import { IPriceListItem, IProduct, ProductType } from '@/types/setup';
import { getAddToBagPayload } from '@/utils/bagUtils';

const WaterfallChart = dynamic(() => import('@ant-design/charts').then((mod) => mod.Waterfall), { ssr: false });

const Circle = styled('div')<{ $color: string }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(props) => props.$color};
  margin-right: 5px; // Space between circle and text
`;

type Props = {
  data: { product: IProduct; priceListItem: IPriceListItem };
  catalog: ICatalog;
  onClose: () => void;
};

const StandaloneWaterfall: React.FC<Props> = ({ data, catalog, onClose }) => {
  const { token } = theme.useToken();

  const [chartData, setChartData] = useState<any[]>([]);
  const [fetchingCfeWaterfall, setFetchingCfeWaterfall] = useState(false);

  const [waterfallType, setWaterFallType] = useState('price');

  const [postPricingEngineApi, { data: waterfallResponse, isLoading }] = usePostPricingEngineApiMutation();
  // console.log('waterfallResponse', waterfallResponse);

  useEffect(() => {
    if (data.priceListItem?.productType?.toLowerCase() === ProductType.Standalone.toLowerCase()) {
      const payload = {
        ...getAddToBagPayload({ products: [data] }),
        catalogId: catalog.id
      };
      setFetchingCfeWaterfall(true);
      postPricingEngineApi({ pathName: 'cfe-waterfall', payload });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog]);

  useEffect(() => {
    if (waterfallResponse?.data) {
      const currLineItem = find(waterfallResponse.data.lineItems, (item) => item.productId === data?.product?.id);
      let details: any[] =
        waterfallType == 'price' ? waterfallResponse.data.discountDetails : waterfallResponse.data.costDiscountDetails;

      details = filter(details, (item) => item.lineItemId === currLineItem.id);

      const _chartData = map(details, (item) => ({
        key: uniqueId(),
        name: item.displayName || item.name,
        value:
          item.adjustmentType === AdjustmentType.pricePoint
            ? item.afterAdjustment
            : item.appliedOnAmount > item.afterAdjustment
              ? -item.adjustmentValue
              : item.adjustmentValue,
        type: item.adjustmentType,
        isTotal: item.adjustmentType === AdjustmentType.pricePoint,
        ...item
      }));
      setFetchingCfeWaterfall(false);
      // console.log({ discountDetails: waterfallResponse.data.discountDetails, _chartData });
      setChartData(_chartData);
    }
  }, [waterfallResponse, waterfallType, data]);

  const nameMap = chartData.reduce((acc: any, item: any) => {
    acc[item.key] = item.name;
    return acc;
  }, {});

  const config = {
    xField: 'key',
    yField: 'value',
    interaction: {
      tooltip: {
        render: (event: any, { title, items }: any) => {
          const item: any = find(chartData, (item) => item.key === title);
          return !item ? (
            '--'
          ) : (
            <Flex vertical>
              <Title>{item.name}</Title>
              {['afterAdjustment', 'appliedOnAmount', 'adjustmentValue'].map((field) => (
                <Flex key={Math.random()} className="items-center" gap={2}>
                  <Circle $color={items?.[0]?.color} />
                  <div className="font-bold">{startCase(field)}: </div>
                  {item[field]}
                </Flex>
              ))}
            </Flex>
          );
        }
      }
    },
    linkStyle: {
      lineDash: [4, 2],
      stroke: token.colorBorder
    },
    style: {
      maxWidth: 40,
      stroke: token.colorBorder,
      fill: (item: any) =>
        item.type === AdjustmentType.pricePoint
          ? 'linear-gradient(90deg, #F9F0FF, #722ED1)'
          : item.type === AdjustmentType.recipe
            ? 'linear-gradient(90deg, #E6F4FF, #1677FF)'
            : 'linear-gradient(90deg, #FFF7E6, #FA8C16)'
    },
    label: {
      text: (item: any) => {
        const maxLength = 12;
        return item.name.length > maxLength ? `${item.name.slice(0, maxLength)}...` : item.name;
      },
      textAlign: (item: any) => (item.isTotal ? 'left' : 'right'),
      position: (item: any) => (item.isTotal ? 'bottom' : 'inside'),
      dx: (item: any) => !item.isTotal && -50,
      style: {
        fill: token.colorText,
        fontSize: (item: any) => (item.isTotal ? 18 : 14),
        fontWeight: (item: any) => (item.isTotal ? '700' : '500'),
        textBaseline: 'middle',
        transform: 'translate(0, -20px) rotate(270deg)'
      }
    },
    axis: {
      x: {
        label: false,
        tick: false,
        labelFormatter: (key: any) => nameMap[key],
        labelFontWeight: 'bold',
        labelFillOpacity: 1.5,
        labelFill: token.colorText,
        // title: 'Product and Market Value Adjustments',
        titlePosition: 'b',
        titleFontSize: 20,
        titleFontWeight: 'bold',
        line: {
          style: {
            stroke: token.colorBorder,
            lineDash: [2, 2]
          }
        }
      },
      y: {
        labelFontWeight: 'bold',
        labelFillOpacity: 1.5,
        labelFill: token.colorText,
        line: {
          style: {
            stroke: token.colorBorder,
            lineDash: [2, 2]
          }
        }
      }
    }
  };

  return (
    <Modal open title={generateModalTitle([data.product.name, 'Waterfall'])} onCancel={onClose} onOk={onClose}>
      {(isLoading || fetchingCfeWaterfall) && <Loading />}
      <div className="flex">
        <div className="flex-1">
          <Tabs
            key="waterfall-type-tab"
            activeKey={waterfallType}
            onChange={setWaterFallType}
            items={[
              { label: 'Price', key: 'price' },
              { label: 'Cost', key: 'cost' }
            ]}
          />
          {isEmpty(chartData) ? <Empty /> : <WaterfallChart data={chartData} height={400} {...config} />}
        </div>
      </div>
    </Modal>
  );
};

export default StandaloneWaterfall;
