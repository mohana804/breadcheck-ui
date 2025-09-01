/* eslint-disable no-unused-vars */
'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Button, Col, Flex, Modal, Row, Spin } from 'antd';
import { filter, map } from 'lodash';

import { CatalogProdCard } from '@/components/catalog/view/CatalogProdCard';
import CatalogProductsList from '@/components/catalog/view/CatalogProductsList';
import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import Form from '@/components/common/form/Form';
import { getColumn } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { useGetPriceBookItemsByPriceBookIdQuery } from '@/redux/actions';
import { CatalogLayoutType } from '@/types/catalog';
import { ProductType } from '@/types/setup/product';

type Props = {
  onCancel: () => any;
  onSubmit: (values: any) => any;
  open: boolean;
  pricebookid: string;
  smartquoteId: string;
}; // eslint-disable-line

const SmartQuoteLineItemForm: React.FC<Props> = ({ onCancel, onSubmit, open, pricebookid }) => {
  const [AGForm] = AntForm.useForm();
  const [allNonOptionProducts, setAllNonOptionProducts] = useState<any>([]);
  const [products, setProducts] = useState<any>([]);

  const {
    data: allProducts = [],
    isSuccess: isallProductsSuccess,
    isLoading
  } = useGetPriceBookItemsByPriceBookIdQuery(pricebookid, { skip: pricebookid === null || pricebookid === undefined });

  const [productsByType, setProductsByType] = useState<any>();

  useEffect(() => {
    if (isallProductsSuccess) {
      setProductsByType({
        [ProductType.Kit]: filter(allProducts, (product) => product.type?.toLowerCase() === 'kit'),
        [ProductType.SalesItem]: filter(allProducts, (product) => product.type?.toLowerCase() === 'salesitem')
      });
      // hide table section for 1ms to re-render the table
      // fixes the issue of Products not getting refreshed in the Grid on PL change
      /* const timer = setTimeout(() => {
        const mappedProds = map(allProducts, (each) => {
          const { product, priceListItem } = each;
          const pli = priceListItem?.[0];
          return {
            productName: product.name,
            productId: product.id,
            productType: product.type
          };
        });

        // source table -- all non-Option type products
        const nonOptionProds = filter(mappedProds, (each) => each?.productType?.toLowerCase() !== 'option');
        setAllNonOptionProducts(nonOptionProds);
      }, 100);
      return () => clearTimeout(timer); */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isallProductsSuccess, pricebookid, allProducts]);

  const handleFinish = (values: any) => {
    onCancel();
  };

  const processProducts = (products: any) => {
    return map(products, (product) => ({
      data: {
        id: product.productId,
        name: product.productName,
        type: product.productType,
        priceListItem: product
      }
    }));
  };
  const handleClickAction = (...params: any) => {
    const { id, name, type, priceListItem } = params[1].data;
    const payload = [
      {
        productName: name,
        productId: id,
        productType: type,
        priceBookId: priceListItem.priceBookId,
        quantity: priceListItem.quantity ?? 1
      }
    ];
    onSubmit({ products: payload });
  };

  return (
    <>
      <Modal maskClosable={false} width="90%" open={open} title="Line Item Create" onCancel={onCancel} footer={null}>
        <Form form={AGForm} fields={[]} hideBtns onFinish={handleFinish} />

        <Title className="mb-2 mt-4">
          <b>Associated Products</b>
        </Title>

        <div className="h-[440px] mb-3">
          {/* <CommonDragDropGrids
            entityName="product"
            dragDropData={allNonOptionProducts}
            sourceGridColumns={[getColumn('productName', 'Available Products')]}
            dropGridColumns={[getColumn('productName', 'Associated Products')]}
            selectedRows={products}
            setSelectedRows={setProducts}
            uniqueFieldName="productId"
          /> */}
          {/* <CatalogLayout>
            <Flex vertical className="h-full">
              <div style={{ height: 'calc(100% - 58px)' }}>
                {isLoading ? (
                  <Flex className="size-full items-center justify-center">
                    <Spin />
                  </Flex>
                ) : productsByType  ? (
                  <CatalogProductsList
                    layout={CatalogLayoutType.Grid}
                    productsByType={productsByType}
                  />
                ) : (
                  <Flex className="size-full items-center justify-center">
                    <Empty type="colorful" />
                  </Flex>
                )}
              </div>
            </Flex>
          </CatalogLayout> */}
          <div style={{ height: 'calc(100% - 58px)' }}>
            <Flex vertical className="h-full">
              <div className="px-28 pb-2 overflow-auto" style={{ height: 'calc(100% - 58px)' }}>
                <Row gutter={[40, 32]}>
                  {processProducts(allProducts).map((product: any) => (
                    <Col key={product.id} lg={6} md={8} sm={12}>
                      <CatalogProdCard prod={product} onClickAction={handleClickAction} />
                    </Col>
                  ))}
                </Row>
              </div>
            </Flex>
          </div>
        </div>
        <Flex gap="small" justify="flex-end">
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={() => AGForm.submit()}>
            Save
          </Button>
        </Flex>
      </Modal>
    </>
  );
};

export default SmartQuoteLineItemForm;
