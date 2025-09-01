import React from 'react';

import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { Flex, theme } from 'antd';
import { flatMap, isEmpty, uniqBy } from 'lodash';

import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import useCatalog from '@/hooks/useCatalog';
import { IPriceListItem, IPriceProduct, ProductType } from '@/types/setup';

import { generateFeatureXCol, generateFeatureXTablePlaceholder } from './helper';
import { EXAMPLE } from '../constants';
import ProductModal, { ProductModalProps, ProductModalState } from '../ProductModal';
import { Product } from '../type/product.type';

export type FeatureOfferingCol = {
  product: Product;
  features: (IPriceProduct & { isAddon: boolean; isDefaultAddon: boolean })[];
  priceListItem: IPriceListItem;
};

export type FeatureXTableRef = {
  addCol: (col: FeatureOfferingCol) => void; // eslint-disable-line
  deleteCol: (colId: string) => void; // eslint-disable-line
};

type Props = {
  product?: Product;
  readOnly?: boolean;
  placeholder?: number;
};

const FeatureXTable = React.forwardRef<FeatureXTableRef, Props>(
  ({ product: featureXProp, placeholder, readOnly }, ref) => {
    const { token } = theme.useToken();
    const { bagData } = useCatalog();

    // STATES
    const [rowData, setRowData] = React.useState<(IPriceProduct & { isAddon: boolean; isDefaultAddon: boolean })[]>([]);
    const [columnDefs, setColumnDefs] = React.useState<ColDef[]>([]);
    const [productModalProps, setProductModalProps] = React.useState<Partial<ProductModalProps>>();
    const [featureOfferingCols, setFeatureOfferingCols] = React.useState<FeatureOfferingCol[]>([]);

    // EFFECTS
    React.useEffect(() => {
      if (placeholder) {
        const featureOfferings = generateFeatureXTablePlaceholder(placeholder);
        console.log({ featureOfferings });
        setFeatureOfferingCols(featureOfferings as any);
      }
    }, [placeholder]);

    React.useEffect(() => {
      const nameCol: ColDef = {
        field: 'name',
        width: 300,
        pinned: 'left',
        headerName: '',
        cellRenderer: (p: ICellRendererParams) => {
          const data = p.data;
          return (
            <Flex className="w-full justify-between items-center">
              <Text level={1}>{data.product.name}</Text>
              {/* {!readOnly && (
                <Flex>
                  <Button type="text" icon={<EditOutlined />} />
                  <Button type="text" icon={<DeleteOutlined />} />
                </Flex>
              )} */}
            </Flex>
          );
        }
      };
      const offerCols: ColDef[] = featureOfferingCols.map((col, index) =>
        generateFeatureXCol({
          ...col,
          index,
          token,
          readOnly,
          bagLineItems: bagData?.lineItems ?? [],
          onAdd: () => {},
          onEdit: (params) => onEditCol(params.product),
          onDelete: (params) => deleteFeatureOfferingCol(params.product.id)
        })
      );
      const _allFeatures = uniqBy(
        flatMap(featureOfferingCols, (col) => col.features),
        'product.id'
      );
      setRowData(_allFeatures);
      setColumnDefs([nameCol, ...offerCols]);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, featureOfferingCols, bagData, readOnly]);

    // METHODS
    const onEditCol = (productInfo: Product) => {
      setProductModalProps({
        // productId: productInfo.id.includes(EXAMPLE) ? undefined : productInfo.id,
        productType: ProductType.FeatureOffering,
        initialValues: productInfo.id.includes(EXAMPLE) ? productInfo : undefined,
        parentProductId: featureXProp?.id
      });
    };

    const onCloseProductModal = () => {
      setProductModalProps(undefined);
    };

    const onProductModalSave = (params: Partial<ProductModalState>, isLastSave: boolean) => {
      if (!productModalProps || !params.product || !params.priceListItem || !isLastSave) return;
      const { initialValues } = productModalProps;
      const { product, priceListItem, features } = params;
      if (initialValues) {
        const updatedFeatureOfferingCols: FeatureOfferingCol[] = featureOfferingCols.map((col) =>
          col.product.id === product.id || col.product.id === initialValues.id
            ? {
                product,
                priceListItem,
                features: features ?? []
              }
            : { ...col }
        );
        setFeatureOfferingCols(updatedFeatureOfferingCols);
      } else {
        const newFeatureOfferingCols = [
          ...featureOfferingCols,
          { product: params.product, priceListItem: params.priceListItem, features: params.features ?? [] }
        ];
        setFeatureOfferingCols(newFeatureOfferingCols);
      }
    };

    // REF
    const addFeatureOfferingCol = (col: FeatureOfferingCol) => {
      setFeatureOfferingCols([...featureOfferingCols, col]);
    };
    const deleteFeatureOfferingCol = (colId: string) => {
      const updatedFeatureOfferingCols = featureOfferingCols.filter((col) => col.product.id !== colId);
      setFeatureOfferingCols(updatedFeatureOfferingCols);
    };
    React.useImperativeHandle(ref, () => ({ addCol: addFeatureOfferingCol, deleteCol: deleteFeatureOfferingCol }));

    if (isEmpty(featureOfferingCols)) return <Empty />;

    return (
      <React.Fragment>
        {productModalProps && (
          <ProductModal {...productModalProps} onClose={onCloseProductModal} onSave={onProductModalSave} />
        )}
        <Table
          table={{
            rowData,
            columnDefs,
            getRowId: (p) => p.data.product.id,
            headerHeight: 116,
            defaultColDef: {
              cellStyle: (params: any) => {
                if (params.data?.isTitleRow) {
                  return { backgroundColor: token.colorPrimaryBg, color: token.colorPrimary, fontSize: 14 };
                }
                return null;
              }
            }
          }}
        />
      </React.Fragment>
    );
  }
);

FeatureXTable.displayName = 'FeatureXTable';

export default FeatureXTable;
