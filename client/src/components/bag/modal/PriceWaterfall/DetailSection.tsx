'use client';
import React, { useEffect, useState } from 'react';

import { BarChartOutlined, EditOutlined, ReloadOutlined, TableOutlined } from '@ant-design/icons';
import { Button, Col, Flex, Form, Row, Space, Tabs, theme, Tooltip } from 'antd';
import { filter, find, isEmpty } from 'lodash';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';

const WaterfallChart = dynamic(() => import('@ant-design/charts').then((mod) => mod.Waterfall), { ssr: false });

import Loading from '@/components/common/loading/Loading';
import { getAdjustmentMetadata } from '@/components/common/metadata/setup/bag';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Checkbox from '@/components/custom/Checkbox';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Text, Title } from '@/components/custom/Typography';
import { AdjustmentType } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import {
  useGetBagByConfigIdQuery,
  useGetPricingEngineApiQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { ILineItem } from '@/types/catalog';
import { IQuote } from '@/types/cpq/quote';
import { getFlatLineItems } from '@/utils/bagUtils';
import { formatCurrency } from '@/utils/currency';

const Circle = styled('div')<{ $color: string }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(props) => props.$color};
  margin-right: 5px; // Space between circle and text
`;

type Props = {
  lineItem?: ILineItem;
  quote?: IQuote;
  profileType?: 'price' | 'cost';
  // eslint-disable-next-line no-unused-vars
  setProfileType: (type: string) => void;
  // eslint-disable-next-line no-unused-vars
  setIsEdit: (flag: boolean) => any;
};

// flag to display cost profile
const flag = false;

const DetailSection: React.FC<Props> = ({ lineItem, profileType, quote, setIsEdit, setProfileType }) => {
  const pathname = usePathname();
  const { token } = theme.useToken();
  const [adjustmentForm] = Form.useForm();

  // eslint-disable-next-line no-unused-vars
  const [openRecipeModal, setOpenRecipeModal] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [simpleRecipeModal, setSimpleRecipeModal] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [isEditField, setIsEditField] = useState<any>();
  const [isChartView, setChartView] = useState(false);
  const [data, setData] = useState<any>([]);
  const [visibleColumns, setVisibleColumns] = useState(data.map((item: any) => item.name));
  const [enabledDiscounts, setEnabledDiscounts] = useState<any[]>([]);
  const [currentLineItem, setCurrentLineItem] = useState<any>(null);
  const [tabItems, setTabItems] = useState<{ label: string; key: string }[]>([]);

  const { data: selectionMap } = useGetSelectOptionsQuery({});
  const {
    data: allAdjustments,
    isFetching: fetchingAdjs,
    refetch: refetchAdjs
  } = useGetPricingEngineApiQuery(
    {
      pathName:
        profileType === 'price'
          ? `${ApiPathNames.Pricing.price_adjs}?lineItemId=${lineItem?.id}&productConfigId=${lineItem?.parentConfigurationId}`
          : `${ApiPathNames.Pricing.cost_adjs}?lineItemId=${lineItem?.id}&productConfigId=${lineItem?.parentConfigurationId}`
    },
    { skip: !lineItem, refetchOnMountOrArgChange: true }
  );

  // const [executeProfiling, { isLoading: executingProfiles }] = useExecuteProfilingByTypeMutation();

  const allRecipesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.priceRecipe });

  const { data: bagData, isSuccess } = useGetBagByConfigIdQuery(lineItem?.parentConfigurationId, {
    skip: !lineItem?.parentConfigurationId
  });

  const quoteId = pathname?.replace(`${RouteNames.Cpq.quote}/`, '');

  useEffect(() => {
    const price = { label: 'Price Profile', key: 'price' };
    const cost = { label: 'Cost Profile', key: 'cost' };
    setTabItems(flag ? [price, cost] : [price]);
  }, []);

  useEffect(() => {
    if (isSuccess) {
      const _lineItems = getFlatLineItems({ bagData, isMDQ: quote?.isMultiDimension || false });
      let foundLI = find(_lineItems, (e) => e?.id === lineItem?.id);
      setCurrentLineItem(foundLI);
    }
  }, [bagData, lineItem, quote, isSuccess]);

  useEffect(() => {
    const enabledDiscs = filter(allAdjustments, (e) => e?.isEnabled || e?.isEnabled === null);
    setEnabledDiscounts(enabledDiscs);
  }, [allAdjustments]);

  useEffect(() => {
    if (isEmpty(allAdjustments)) {
      adjustmentForm.setFieldsValue({
        adjFields: [{ adjustmentType: null, adjustmentValue: null, name: null, disable: null }]
      });
      setData([]);
    } else {
      const enabledDiscs = filter(allAdjustments, (e) => e?.isEnabled);

      let groupCounter = 0;
      const updateGroups = allAdjustments?.map((item: any) => {
        if (item.adjustmentType === 'Recipe') {
          return { ...item, disable: !item.isEnabled, group: groupCounter };
        } else if (item.adjustmentType === 'PricePoint') {
          groupCounter++;
          return { ...item, disable: !item.isEnabled };
        }
        return item;
      });

      adjustmentForm.setFieldsValue({ adjFields: updateGroups });
      const chartData = enabledDiscs
        .filter(
          (discount: any) =>
            (discount.adjustmentType === AdjustmentType.pricePoint ||
              discount.adjustmentType === AdjustmentType.recipe ||
              discount.adjustmentType === AdjustmentType.discountPercentage) &&
            (discount.isEnabled || discount.isEnabled === null)
        )
        .map((item: any) => ({
          key: item.id,
          name: item.displayName || item.name,
          value:
            item.adjustmentType === AdjustmentType.pricePoint
              ? item.afterAdjustment
              : item.appliedOnAmount > item.afterAdjustment
                ? -item.adjustmentValue
                : item.adjustmentValue,
          type: item.adjustmentType,
          isTotal: item.adjustmentType === AdjustmentType.pricePoint
        }));
      setData(chartData);
    }
  }, [allAdjustments, adjustmentForm, profileType]);

  useEffect(() => {
    setVisibleColumns(data.map((item: any) => item.name));
  }, [data]);

  const toggleColumn = (name: any) => {
    setVisibleColumns((prev: any) =>
      prev.includes(name) ? prev.filter((item: any) => item !== name) : [...prev, name]
    );
  };

  const filteredData = data.filter((item: any) => visibleColumns.includes(item.name));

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
          const item = find(enabledDiscounts, (item) => item.id === title);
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

  const handleRefresh = async () => {
    await refetchAdjs();
  };

  const onEditRecipeDiscount = (recipe: any) => {
    setIsEditField(recipe?.name);
    setOpenRecipeModal(true);
  };

  const onProfileChange = (value: string) => {
    setProfileType(value);
  };

  // eslint-disable-next-line no-unused-vars
  const onAddAdjClick = () => {
    setSimpleRecipeModal(true);
  };

  return (
    <div>
      <Flex vertical gap={8} className="mt-4">
        <Row>
          <Col span={8}>
            <Text>Name</Text>
          </Col>
          <Col span={8}>
            <Text>Net Unit Price</Text>
          </Col>
          <Col span={8}>
            <Text>Quantity</Text>
          </Col>
        </Row>
        <Row>
          <Col span={8}>
            <Text style={{ color: token.colorPrimary }}>{currentLineItem?.productName}</Text>
          </Col>
          <Col span={8}>
            <Text style={{ color: token.colorPrimary }}>
              {formatCurrency(currentLineItem?.netUnitPrice ?? 0, currentLineItem?.currencyIsoCode)}
              {}
            </Text>
          </Col>
          <Col span={8}>
            <Text style={{ color: token.colorPrimary }}>{currentLineItem?.quantity}</Text>
          </Col>
        </Row>
      </Flex>

      <div className="mt-4">
        <Flex className="justify-between">
          <Space size="middle">
            <Title>Associated Discounts</Title>
            <Tooltip title="Refresh Adjustments">
              <ReloadOutlined
                className="text-sm mr-2"
                onClick={handleRefresh}
                style={{ color: token.colorPrimaryActive }}
              />
            </Tooltip>
          </Space>
          <div>
            <Tabs activeKey={profileType} onChange={(val) => onProfileChange(val)} items={tabItems} />
          </div>
          <div>
            <Button type="text" icon={<EditOutlined />} onClick={() => setIsEdit(true)}>
              Edit
            </Button>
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
        <div className="h-full mt-2 overflow-hidden">
          {isChartView ? (
            <>
              {isEmpty(data) ? (
                <Flex align="center" justify="center" className="size-full">
                  <Empty type="colorful" />
                </Flex>
              ) : (
                <>
                  {fetchingAdjs && <Loading />}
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
              )}
            </>
          ) : (
            <Table
              loading={fetchingAdjs}
              table={{
                rowData: enabledDiscounts,
                columnDefs: mapTableColumns({
                  fields: getAdjustmentMetadata({
                    currencyIsoCode: currentLineItem?.currencyIsoCode,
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
        </div>
      </div>
    </div>
  );
};

export default DetailSection;
