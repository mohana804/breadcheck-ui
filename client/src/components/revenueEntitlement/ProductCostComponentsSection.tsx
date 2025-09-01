import React from 'react';

import { Col, Divider, Row } from 'antd';
import { find, map } from 'lodash';

import { ApiPathNames } from '@/constants/entity';
import { useGetMetabenchApiQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { ICostComponent } from '@/types/setup';
import { formatCurrency } from '@/utils/currency';

import { FormItem } from '../common2';
import { FormItemType } from '../common2/form/type/form.type';
import { Text } from '../custom/Typography';
import { Product } from '../setup/productv2/type/product.type';

export type ProductCostComponentsSectionProps = {
  product: Product;
  onCostComponentsQuerySuccess: (ccs: (ICostComponent & { productFamily: string })[]) => void; // eslint-disable-line
};
export const ProductCostComponentsSection: React.FC<ProductCostComponentsSectionProps> = ({
  product,
  onCostComponentsQuerySuccess
}) => {
  // STATES
  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const currenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const costComponentsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.Cost.components_by_productId}/${product.id}` },
    { refetchOnMountOrArgChange: true }
  );

  // EFFECTS
  React.useEffect(() => {
    if (costComponentsQuery.data) {
      onCostComponentsQuerySuccess(
        map(costComponentsQuery.data, (cc) => ({ ...cc, productFamily: product.productFamilyName }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [costComponentsQuery]);

  // METHODS

  return (
    <div>
      <Text strong level={4}>
        {product.name}
      </Text>
      <Divider className="border-neutral-300 mt-1" />

      <div className="flex flex-col gap-3">
        {costComponentsQuery.data?.map((cc: ICostComponent) => (
          <div
            key={cc.id}
            className="p-3 rounded-lg bg-neutral-50 shadow border-neutral-200"
            style={{ border: '1px solid' }}
          >
            <Text strong>{cc.name}</Text>
            <Row gutter={[8, 8]} className="mt-2">
              <Col span={12}>
                <Text level={2}>Price</Text>
              </Col>
              <Col span={12}>
                <Text level={2} strong>
                  {formatCurrency(
                    Number(cc.price?.toFixed(2) ?? 0),
                    find(currenciesQuery.data, { id: cc.currencyId })?.currencyIsoCode
                  )}
                </Text>
              </Col>

              <Col span={12}>
                <Text level={2}>Factor</Text>
              </Col>
              <Col span={12}>
                <Text level={2} strong>
                  {cc.factor}
                </Text>
              </Col>

              <Col span={12}>
                <Text level={2}>Price UOM</Text>
              </Col>
              <Col span={12}>
                <Text level={2} strong>
                  {find(uomsQuery.data, { id: cc.uomId })?.name}
                </Text>
              </Col>

              <Col span={12}>
                <Text level={2}>Price Type</Text>
              </Col>
              <Col span={12}>
                <Text level={2} strong>
                  {cc.priceType}
                </Text>
              </Col>

              <Col span={12}>
                <div className="flex size-full items-center">
                  <Text level={2}>Usage</Text>
                </div>
              </Col>
              <Col span={12}>
                <FormItem
                  hideLabel
                  field={{
                    name: cc.id,
                    type: FormItemType.NUMBER,
                    formItemProps: { componentProps: { placeholder: 'Enter Usage' } }
                  }}
                />
              </Col>
            </Row>
          </div>
        ))}
      </div>
    </div>
  );
};
