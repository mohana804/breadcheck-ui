'use client';

import React, { useEffect, useState } from 'react';

const WaterfallChart = dynamic(() => import('@ant-design/charts').then((mod) => mod.Waterfall), { ssr: false });

import { BarChartOutlined, TableOutlined } from '@ant-design/icons';
import { Col, Flex, Row, Tabs, theme } from 'antd';
import { filter, find, isEmpty, uniqueId } from 'lodash';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import { getAdjustmentMetadata } from '@/components/common/metadata/setup/bag';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Checkbox from '@/components/custom/Checkbox';
import Empty from '@/components/custom/Empty';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import PriceRecipeModalForm from '@/components/setup/priceRecipe/PriceRecipeForm';
import { AdjustmentType } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllSetupObjectsQuery, useGetSelectOptionsQuery, usePostCpqApiQQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IPriceRecipe } from '@/types/setup';

const Circle = styled('div')<{ $color: string }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(props) => props.$color};
  margin-right: 5px; // Space between circle and text
`;

type Props = {
  open: boolean;
  quoteId: string;
  onCancel: () => void;
};

// flag to display cost profile
const flag = false;

const OfferPriceWaterfall: React.FC<Props> = ({ ...props }) => {
  const { open, quoteId, onCancel } = props;
  const { token } = theme.useToken();

  const [data, setData] = useState<any>([]);
  const [profileType, setProfileType] = useState('price');
  const [isChartView, setChartView] = useState(false);
  const [isEditField, setIsEditField] = useState<any>();
  const [openRecipeModal, setOpenRecipeModal] = useState(false);
  const [enabledDiscounts, setEnabledDiscounts] = useState<any[]>([]);
  const [visibleColumns, setVisibleColumns] = useState(data.map((item: any) => item.name));
  const [tabItems, setTabItems] = useState<{ label: string; key: string }[]>([]);

  const { data: selectionMap } = useGetSelectOptionsQuery({});
  const { data: allPriceDiscounts, isLoading: isPriceDiscsLoading } = usePostCpqApiQQuery(
    { pathName: `${ApiPathNames.Cpq.execute_quote_price}/${quoteId}` },
    { skip: !quoteId }
  );
  const { data: allCostDiscounts, isLoading: isCostDiscsLoading } = usePostCpqApiQQuery(
    { pathName: `${ApiPathNames.Cpq.execute_quote_cost}/${quoteId}` },
    { skip: !quoteId }
  );
  const allRecipesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.priceRecipe });

  const filteredData = data.filter((item: any) => visibleColumns.includes(item.name));

  const toggleColumn = (name: any) => {
    setVisibleColumns((prev: any) =>
      prev.includes(name) ? prev.filter((item: any) => item !== name) : [...prev, name]
    );
  };

  useEffect(() => {
    const price = { label: 'Price Profile', key: 'price' };
    const cost = { label: 'Cost Profile', key: 'cost' };
    setTabItems(flag ? [price, cost] : [price]);
  }, []);

  const nameMap = data.reduce((acc: any, item: any) => {
    acc[item.key] = item.name;
    return acc;
  }, {});

  const config = {
    xField: 'key',
    yField: 'value',
    interaction: {
      tooltip: {
        render: (event: any, { title, items }: any) => {
          const item = find(filteredData, (item) => item.key === title);
          return (
            <Flex vertical>
              <Title>{item.name}</Title>
              <Flex className="items-center" gap={2}>
                <Circle $color={items?.[0]?.color} />
                <div className="font-bold">AfterAdjustment: </div>
                {item.afterAdjustment}
              </Flex>
              <Flex className="items-center" gap={2}>
                <Circle $color={items?.[0].color} />
                <div className="font-bold">AppliedOnAmount: </div>
                {item.appliedOnAmount}
              </Flex>
              <Flex className="items-center" gap={2}>
                <Circle $color={items?.[0]?.color} />
                <div className="font-bold">AdjustmentValue: </div>
                {item.adjustmentValue}
              </Flex>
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

  useEffect(() => {
    if (
      (profileType == 'cost' && !isEmpty(allCostDiscounts)) ||
      (profileType == 'price' && !isEmpty(allPriceDiscounts))
    ) {
      // const enabledDiscs = filter(allPriceDiscounts, (e: any) => e?.isEnabled);
      // setEnabledDiscounts(enabledDiscs);
      const chartData =
        profileType == 'cost'
          ? allCostDiscounts
          : allPriceDiscounts
              .filter(
                (discount: any) =>
                  (discount.adjustmentType === AdjustmentType.pricePoint ||
                    discount.adjustmentType === AdjustmentType.recipe ||
                    discount.adjustmentType === AdjustmentType.discountPercentage) &&
                  (discount.isEnabled || discount.isEnabled === null)
              )
              .map((item: any) => ({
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
      setData(chartData);
    } else {
      setData([]);
    }
  }, [allCostDiscounts, allPriceDiscounts, profileType]);

  useEffect(() => {
    setVisibleColumns(data.map((item: any) => item.name));
  }, [data]);

  useEffect(() => {
    const enabledDiscs = filter(
      profileType == 'cost' ? allCostDiscounts : allPriceDiscounts,
      (e) => e?.isEnabled || e?.isEnabled === null
    );
    setEnabledDiscounts(enabledDiscs);
  }, [allCostDiscounts, allPriceDiscounts, profileType]);

  const onEditRecipeDiscount = (recipe: any) => {
    setIsEditField(recipe?.name);
    setOpenRecipeModal(true);
  };

  return (
    <Modal
      loading={isPriceDiscsLoading || isCostDiscsLoading}
      open={open}
      title="Price Waterfall"
      onCancel={onCancel}
      footer={null}
      width="75%"
    >
      {openRecipeModal && (
        <PriceRecipeModalForm
          editedData={find(allRecipesQuery.data, (recipe: IPriceRecipe) =>
            recipe.name?.toLowerCase()?.includes(isEditField?.toLowerCase())
          )}
          mode={Mode.Edit}
          open={openRecipeModal}
          quoteId={quoteId}
          onClose={() => setOpenRecipeModal(false)}
        />
      )}
      <Flex className="justify-between">
        <Tabs activeKey={profileType} onChange={(val) => setProfileType(val)} items={tabItems} />
        <div>
          <Button
            type="text"
            icon={<TableOutlined />}
            style={{ color: !isChartView ? token.blue : '' }}
            onClick={() => setChartView(false)}
          />
          <Button
            type="text"
            icon={<BarChartOutlined />}
            style={{ color: isChartView ? token.blue : '' }}
            onClick={() => setChartView(true)}
          />
        </div>
      </Flex>
      {isEmpty(data) ? (
        <Flex align="center" justify="center" className="size-full">
          <Empty type="colorful" />
        </Flex>
      ) : isChartView ? (
        <>
          <WaterfallChart data={filteredData} height={400} {...config} />
          <Row>
            {data.map((item: any) => (
              <Col span={4} key={item.key}>
                <Checkbox
                  className="w-full"
                  checked={visibleColumns.includes(item.name)}
                  onChange={() => toggleColumn(item.name)}
                >
                  {item.name}
                </Checkbox>
              </Col>
            ))}
          </Row>
        </>
      ) : (
        <Table
          loading={isPriceDiscsLoading || isCostDiscsLoading}
          table={{
            rowData: enabledDiscounts,
            columnDefs: mapTableColumns({
              fields: getAdjustmentMetadata({
                currencyIsoCode: enabledDiscounts?.[0]?.currencyIsoCode,
                quoteId,
                selectionMap,
                allRecipes: allRecipesQuery.data,
                onEditRecipeDiscount
              }),
              selectionMap
            }),
            rowClassRules: {
              'price-point-row': (params) => {
                return params.data.adjustmentType === AdjustmentType.pricePoint;
              },
              'recipe-row': (params) => {
                return params.data.adjustmentType === AdjustmentType.recipe;
              },
              'discount-row': (params) => {
                return !(
                  params.data.adjustmentType === AdjustmentType.recipe ||
                  params.data.adjustmentType === AdjustmentType.pricePoint
                );
              }
            }
          }}
        />
      )}
    </Modal>
  );
};

export default OfferPriceWaterfall;
