import React from 'react';

import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, theme } from 'antd';
import styled from 'styled-components';

import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { useGetPriceListItemsByProductIdsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { IPriceListItem, IPriceProduct, ProductType } from '@/types/setup';

import FeatureXTable, { FeatureXTableRef } from './FeatureXTable';
import { featureXPlaceHolder, PLACEHOLDER, templateFeaturexColumnDefs } from '../constants';
import ProductModal, { ProductModalProps, ProductModalState } from '../ProductModal';
import { Product } from '../type/product.type';

const Section = styled.div<{ borderColor: string }>`
  padding: 16px;
  border-radius: 8px;
  border: 1px solid ${(props) => props.borderColor};

  &:not(:last-child) {
    margin-bottom: 16px;
  }
`;

type FeatureXModalProps = {
  productId?: string;
  placeholder?: number;
  onClose: () => void;
};
const FeatureXModal: React.FC<FeatureXModalProps> = ({ productId, placeholder, onClose }) => {
  const { token } = theme.useToken();
  const featureXTableRef = React.useRef<FeatureXTableRef>(null);

  // QUERIES
  const productByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.products}/${productId}` },
    { skip: !productId || productId === PLACEHOLDER, refetchOnMountOrArgChange: true }
  );
  const productPriceListItemQuery = useGetPriceListItemsByProductIdsQuery(
    { productIds: [productByIdQuery.data?.id] },
    { skip: !productByIdQuery.data }
  );

  // STATES
  const [featureX, setFeatureX] = React.useState<IPriceProduct>(featureXPlaceHolder as any);
  const [productModalProps, setProductModalProps] = React.useState<Partial<ProductModalProps>>();

  // EFFECTS
  React.useEffect(() => {
    if (productByIdQuery.data && productPriceListItemQuery.data) {
      const product: Product = productByIdQuery.data;
      const priceListItem: IPriceListItem = productPriceListItemQuery.data[0];
      setFeatureX({ product, priceListItem });
    }
  }, [productByIdQuery, productPriceListItemQuery]);

  //METHODS
  // eslint-disable-next-line no-unused-vars
  const onAddProduct = (productType?: ProductType) => {
    setProductModalProps({ productType });
  };

  const onEditFeatureX = () => {
    const { product } = featureX;
    const isPlaceholder = product.id === PLACEHOLDER;
    setProductModalProps({
      product: isPlaceholder ? undefined : product,
      productType: ProductType.FeatureX,
      hasFeatures: ProductType.FeatureX && placeholder === -1,
      initialValues: isPlaceholder ? product : undefined
    });
  };

  const onProductModalSave = (params: Partial<ProductModalState>, isLastSave: boolean) => {
    if (!productModalProps) return;
    if (productModalProps.productType == ProductType.FeatureX) {
      setFeatureX((prev) => ({ ...prev, ...params }));
      if (placeholder === -1 && isLastSave && featureXTableRef.current) {
        featureXTableRef.current.addCol({
          product: params.product!,
          features: params.features!,
          priceListItem: params.priceListItem!
        });
      }
    }
    if (productModalProps.productType == ProductType.FeatureOffering && isLastSave && featureXTableRef.current) {
      featureXTableRef.current.addCol({
        product: params.product!,
        features: params.features!,
        priceListItem: params.priceListItem!
      });
    }
  };

  const onCloseProductModal = () => {
    setProductModalProps(undefined);
  };

  const isHasFeatureX = featureX.product && featureX.priceListItem && featureX.product.id !== PLACEHOLDER;
  return (
    <Modal open title={generateModalTitle(['FeatureX Template'])} onCancel={onClose}>
      {/* MODALS */}
      {productModalProps && (
        <ProductModal {...productModalProps} onClose={onCloseProductModal} onSave={onProductModalSave} />
      )}

      {/* INFORMATION */}
      <Section borderColor={token.colorBorder}>
        <Flex className="justify-between mb-4">
          <Text>Information</Text>
          <Button type="text" className="text-primary-light" icon={<EditOutlined />} onClick={onEditFeatureX}>
            Edit
          </Button>
        </Flex>
        <div className="h-[80px] [&_.ag-root-wrapper]:min-h-0">
          <Table
            loading={productByIdQuery.isFetching || productPriceListItemQuery.isFetching}
            table={{
              rowData: [{ ...featureX.priceListItem, ...featureX.product }],
              columnDefs: templateFeaturexColumnDefs
            }}
          />
        </div>
      </Section>

      {/* FEATURES */}
      <Section borderColor={token.colorBorder}>
        <Flex className="justify-between mb-4">
          <Text>
            Features{' '}
            {!isHasFeatureX && placeholder !== -1 && (
              <span style={{ color: token.colorErrorText }}>
                (Please Edit FeatureX first then you can edit this Features section)
              </span>
            )}
          </Text>
          {isHasFeatureX && placeholder !== -1 && (
            <Button
              type="text"
              className="text-primary-light"
              icon={<PlusOutlined />}
              onClick={() => onAddProduct(ProductType.FeatureOffering)}
            >
              Add your offer
            </Button>
          )}
        </Flex>

        <FeatureXTable
          ref={featureXTableRef}
          readOnly={!isHasFeatureX || placeholder === -1}
          product={featureX.product}
          {...{ placeholder }}
        />
      </Section>
    </Modal>
  );
};

export default FeatureXModal;
