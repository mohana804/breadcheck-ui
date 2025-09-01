import React from 'react';

import { BarChartOutlined, InfoCircleOutlined, TableOutlined } from '@ant-design/icons';
import { Checkbox, Col, Flex, Row, theme } from 'antd';
import { filter, find, isArray, isEmpty, map, startCase } from 'lodash';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import { CustomBar, Modal, ModalProps, Table } from '@/components/common2';
import { Quote } from '@/components/cpq/quote/type/quote.type';
import Empty from '@/components/custom/Empty';
import { Text, Title } from '@/components/custom/Typography';
import { AdjustmentType } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { LineItem } from '@/contexts/bag/type';
import { useGetPricingEngineApiQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { IPriceRecipe } from '@/types/setup';
import { formatCurrency } from '@/utils/currency';

import { getEditPriceWaterfallMetadata, getPriceWaterfallMetadata } from '../metadata/priceWaterfall.metadata';

export type PriceWaterfallModalProps = ModalProps & {
  quote?: Quote;
  lineItem: LineItem;
};
export const PriceWaterfallModal: React.FC<PriceWaterfallModalProps> = ({ quote, lineItem, ...modalProps }) => {
  // STATES
  const [viewType, setViewType] = React.useState<'table' | 'chart' | 'edit'>('chart');

  // QUERIES
  const recipesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.priceRecipe });
  const priceAdjustmentsQuery = useGetPricingEngineApiQuery({
    pathName: `${ApiPathNames.Pricing.price_adjs}?lineItemId=${lineItem?.id}&productConfigId=${lineItem.parentConfigurationId}`
  });

  // EFFECTS
  // METHODS

  return (
    <Modal open title={['Price Waterfall']} {...modalProps} hideFooter={viewType !== 'edit'} okText="Save">
      {(contentHeight) => {
        return (
          <React.Fragment>
            <Row className="mb-5">
              {map(
                {
                  name: lineItem.productName,
                  quantity: lineItem.quantity,
                  netUnitPrice: formatCurrency(lineItem.netUnitPrice, lineItem.currencyIsoCode)
                },
                (value, key) => (
                  <Col span={key === 'name' ? 10 : 7} key={key}>
                    <Text ellipsis>{startCase(key)}</Text>
                    <div></div>
                    <Text className="text-primary-light pr-3" ellipsis strong>
                      {value}
                    </Text>
                  </Col>
                )
              )}
            </Row>

            <CustomBar
              className="mb-2"
              left={() => [
                <Title key={Math.random().toString()} className="font-bold">
                  Adjustments
                </Title>
              ]}
              right={(common) => [
                common.edit({
                  children: 'Edit',
                  type: viewType === 'edit' ? 'primary' : undefined,
                  onClick: () => setViewType('edit')
                }),
                common.button({
                  icon: <TableOutlined />,
                  type: viewType === 'table' ? 'primary' : undefined,
                  onClick: () => setViewType('table')
                }),
                common.button({
                  icon: <BarChartOutlined />,
                  type: viewType === 'chart' ? 'primary' : undefined,
                  onClick: () => setViewType('chart')
                })
              ]}
            />
            <div style={{ height: `calc(${contentHeight} - 124px)`, overflow: 'auto' }}>
              {isEmpty(priceAdjustmentsQuery.data) && <Empty />}
              {!isEmpty(priceAdjustmentsQuery.data) && (
                <>
                  {viewType === 'table' && (
                    <TableView
                      quote={quote}
                      loading={recipesQuery.isFetching || priceAdjustmentsQuery.isFetching}
                      recipes={recipesQuery.data}
                      priceAdjustments={priceAdjustmentsQuery.data}
                    />
                  )}
                  {viewType === 'chart' && <ChartView priceAdjustments={priceAdjustmentsQuery.data} />}
                  {viewType === 'edit' && <EditView priceAdjustments={priceAdjustmentsQuery.data} />}
                </>
              )}
            </div>
          </React.Fragment>
        );
      }}
    </Modal>
  );
};

const TableView: React.FC<{ quote?: Quote; loading: boolean; recipes: IPriceRecipe[]; priceAdjustments: any[] }> = ({
  quote,
  loading,
  recipes,
  priceAdjustments
}) => {
  return (
    <Table
      loading={loading}
      rowData={priceAdjustments}
      metadata={{
        metadata: getPriceWaterfallMetadata(),
        rowActions: (common, data) => {
          const { name, discountSource, adjustmentType } = data;
          const parsedData = JSON.parse(discountSource);
          const updatedDiscountSrc = isArray(parsedData) ? parsedData : [parsedData];
          const recipe = find(
            recipes,
            (recipe: IPriceRecipe) =>
              recipe.name?.toLowerCase()?.includes(name?.toLowerCase()) ||
              recipe.priceType === SelectionNames.Setup.PriceRecipe.price_type.cumulative_range
          );

          const sortedDiscountSource = (updatedDiscountSrc || []).sort((a: any, b: any) => a.sequence - b.sequence);
          const actions: React.ReactNode[] = [
            common.custom({
              icon: <InfoCircleOutlined />,
              action: 'Info',
              tooltipProps: {
                color: 'white',
                title: (
                  <Flex vertical>
                    {map(
                      sortedDiscountSource,
                      (item: any) =>
                        item && (
                          <React.Fragment>
                            <Text level={2} className="text-[#333]">
                              <span className="mr-2">{item?.key}:</span>
                              <b>{item?.value}</b>
                            </Text>
                          </React.Fragment>
                        )
                    )}
                  </Flex>
                )
              }
            })
          ];
          if (adjustmentType === 'Recipe' && recipe?.scope === 'quote' && recipe.scopeValue === quote?.id)
            actions.push(common.edit(() => {}));
          return actions;
        }
      }}
      defaultColDef={{
        cellClassRules: {
          'bg-[#f9f0ffa3]': ({ data }) => data.adjustmentType === AdjustmentType.recipe,
          'bg-[#e6f4ffa3]': ({ data }) => data.adjustmentType === AdjustmentType.pricePoint
        }
      }}
      suppressAutoSizeOnFirstRender
    />
  );
};

const WaterfallChart = dynamic(() => import('@ant-design/charts').then((mod) => mod.Waterfall), { ssr: false });
const ChartView: React.FC<{ priceAdjustments: any[] }> = ({ priceAdjustments }) => {
  const { token } = theme.useToken();
  // STATES
  const [chartData, setChartData] = React.useState<any>();
  const [visibledCols, setVisibledCols] = React.useState<string[]>([]);

  // EFFECTS
  React.useEffect(() => {
    if (isEmpty(priceAdjustments)) {
      setChartData([]);
    } else {
      const enabledDiscs = filter(priceAdjustments, (e) => e?.isEnabled || e.isEnabled === null);

      const chartData = enabledDiscs
        .filter((discount: any) =>
          [AdjustmentType.pricePoint, AdjustmentType.recipe, AdjustmentType.discountPercentage].includes(
            discount.adjustmentType
          )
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
      setVisibledCols(chartData?.map((col) => col.key));
      setChartData(chartData);
    }
  }, [priceAdjustments]);

  // METHODS
  const onCheckCol = (key: string, checked: boolean) => {
    if (checked) setVisibledCols((prev) => [...prev, key]);
    else setVisibledCols((prev) => prev.filter((item) => item !== key));
  };

  const nameMap = chartData?.reduce((acc: any, item: any) => {
    acc[item.key] = item.name;
    return acc;
  }, {});
  const config = {
    xField: 'key',
    yField: 'value',
    interaction: {
      tooltip: {
        render: (event: any, { title, items }: any) => {
          const item = find(priceAdjustments, (item) => item.id === title);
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
  return (
    <React.Fragment>
      <div>
        <WaterfallChart
          data={chartData?.filter((col: any) => visibledCols.includes(col.key))}
          height={400}
          {...config}
        />
      </div>
      <Text>Displaying Columns</Text>
      <div className="mb-3"></div>
      <Row>
        {chartData?.map((col: any) => (
          <Col key={col.key} span={8}>
            <Checkbox checked={visibledCols.includes(col.key)} onChange={(e) => onCheckCol(col.key, e.target.checked)}>
              {col.name}
            </Checkbox>
          </Col>
        ))}
      </Row>
    </React.Fragment>
  );
};
const Circle = styled('div')<{ $color: string }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(props) => props.$color};
  margin-right: 5px; // Space between circle and text
`;

const EditView: React.FC<{ priceAdjustments: any[] }> = ({ priceAdjustments }) => {
  const convertToTreeData = () => {
    const rowData: any[] = [];
    let tree: string[] = [];
    priceAdjustments.forEach((adj) => {
      const { adjustmentType } = adj;
      if (adjustmentType === 'PricePoint') {
        tree = [adj.id];
        rowData.push({ ...adj, tree });
      } else rowData.push({ ...adj, tree: [...tree, adj.id] });
    });

    return rowData;
  };

  return (
    <Table
      rowData={convertToTreeData()}
      metadata={{ metadata: getEditPriceWaterfallMetadata() }}
      treeFieldName="tree"
      autoGroupColumnDef={{
        field: 'name',
        headerName: 'Name',
        rowDrag: (params) => params.data.adjustmentType === 'Recipe'
      }}
      groupDefaultExpanded={-1}
    />
  );
};
