import React from 'react';

import { Col, Flex, Row } from 'antd';
import { find, isEmpty, map } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import Empty from '@/components/custom/Empty';
import Input from '@/components/custom/Input';
import { Text, Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useGetAllMetabenchObjectsQuery,
  useGetPriceListItemsByProductIdsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import setupAPI from '@/redux/actions/setupAPI';
import { ICostComponent, IPriceProfile, IProduct } from '@/types/setup';
import { formatCurrency } from '@/utils/currency';

export type CostProfileProps = {
  editable?: boolean;
  product: IProduct;
};
const CostProfile: React.FC<CostProfileProps> = ({ editable, product }) => {
  const dispatch = useAppDispatch();

  // STATES
  const [pricePoints, setPricepoints] = React.useState<
    { name: string; products: { data: IProduct; costComponents: ICostComponent[] }[] }[]
  >([]);

  // QUERIES
  const pliQuery = useGetPriceListItemsByProductIdsQuery({ productIds: [product.id] });
  const currenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const priceProfileQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.priceProfile}/${pliQuery.data?.[0].costProfileId}` },
    { skip: !pliQuery.data }
  );
  const costCompsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.Cost.agent_components_by_agentId}/${product.id}` },
    { refetchOnMountOrArgChange: true }
  );

  const fetchProductsByFamily = async (productFamilyId: string) => {
    const res: any = await dispatch(
      setupAPI.endpoints.getSetupObject.initiate({
        pathName: `${ApiPathNames.Setup.products_by_familyId}/${productFamilyId}`
      })
    );
    return res.data as IProduct[];
  };

  // EFFECTS
  React.useEffect(() => {
    if (!priceProfileQuery.data || !costCompsQuery.data) return;

    (async () => {
      const profile: IPriceProfile = priceProfileQuery.data;
      const promises = map(
        profile.steps.filter((step) => step.pricingMethod === 'productFamily'),
        async (step) => {
          const products = await fetchProductsByFamily(step.scopeValue);
          return {
            name: step.pricePoint,
            products: products.map((prod) => {
              return {
                data: prod,
                costComponents: costCompsQuery.data.filter(({ productId }: ICostComponent) => productId === prod.id)
              };
            })
          };
        }
      );

      const pps: typeof pricePoints = await Promise.all(promises);
      setPricepoints(pps);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceProfileQuery, costCompsQuery]);

  // METHODS

  return (
    <CollapseBox title="Cost Profile" titleLevel={5}>
      <Title className="mb-3">Price Profile: {priceProfileQuery.data?.name}</Title>
      <Flex vertical gap="12px">
        {pricePoints.map((pp) => (
          <CollapseBox key={pp.name} title={pp.name} titleLevel={5}>
            {isEmpty(pp.products) && <Empty />}
            <Flex className="gap-3 overflow-x-auto size-full">
              {pp.products.map((product) => (
                <div
                  key={product.data.id}
                  className="shadow-lg rounded-md p-2 basis-[250px] shrink-0"
                  style={{ border: '1px solid #ccc' }}
                >
                  <Text strong>{product.data.name}</Text>
                  <div className="mb-3"></div>
                  <Row gutter={[0, 8]}>
                    {product.costComponents.map((cc) => (
                      <>
                        <Col span={12}>
                          <Text level={2}>{cc.name}</Text>
                        </Col>
                        <Col span={12}>
                          <Flex className="justify-end">
                            {editable ? (
                              <Input size="small" placeholder="Enter Price" className="w-[100px]" />
                            ) : (
                              `${formatCurrency(cc.price, find(currenciesQuery.data, (curr) => curr.id === cc.currencyId)?.currencyIsoCode)}`
                            )}
                          </Flex>
                        </Col>
                      </>
                    ))}
                  </Row>
                </div>
              ))}
            </Flex>
          </CollapseBox>
        ))}
      </Flex>
    </CollapseBox>
  );
};

export default CostProfile;
