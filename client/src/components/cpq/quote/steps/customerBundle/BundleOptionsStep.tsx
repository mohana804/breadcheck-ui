import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { differenceBy, each, filter, find, isEmpty, map, uniqBy } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { getProductOptionsMetadata } from '@/components/common/metadata/cpq/quote/customerBundleOptionsMetadata';
import StepButtons from '@/components/common/StepButtons';
import CommonProductTable from '@/components/setup/product/CommonProductTable';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllSetupObjectsQuery, useGetSetupObjectQuery, usePostSetupObjectMutation } from '@/redux/actions';
import { IPriceListItem } from '@/types/setup';
import { IProduct } from '@/types/setup/product';

import { EditedBundle } from '../../modal/CustomerBundleModal';

type Props = {
  editedBundle?: EditedBundle;
  onCancel: () => any;
  onNextStep: () => any;
  onBackStep: () => any;
  setEditedBundle: React.Dispatch<React.SetStateAction<EditedBundle | undefined>>;
};
const BundleOptionsStep: React.FC<Props> = ({ editedBundle, onCancel, onNextStep, onBackStep, setEditedBundle }) => {
  const gridApi = useRef<GridApi | null>(null);

  const [rowData, setRowData] = useState<
    {
      product: IProduct;
      priceListItem: IPriceListItem;
      // options: { product: IProduct; priceListItem: IPriceListItem }[];
    }[]
  >([]);
  const [pagination, setPagination] = useState({ page: 1, size: 20 });
  const [totalElements, setTotalElements] = useState(0);

  const allProductsRef = useRef<
    {
      product: IProduct;
      priceListItem: IPriceListItem;
      // options: { product: IProduct; priceListItem: IPriceListItem }[];
    }[]
  >([]);
  const optionGrpAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${editedBundle?.product?.templates?.[0].id}` },
    { skip: isEmpty(editedBundle?.product?.templates) }
  );

  const [postSetupObject] = usePostSetupObjectMutation();

  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });

  useEffect(() => {
    (async () => {
      if (editedBundle?.product) {
        const res: any = await postSetupObject({
          pathName: `price-list-items/product/${editedBundle?.product?.id}?page=${pagination.page - 1}&size${pagination.size}`,
          payload: {}
        });
        console.log({ res });

        if (res.data) {
          const rows: {
            product: IProduct;
            priceListItem: IPriceListItem;
            // options: { product: IProduct; priceListItem: IPriceListItem }[];
          }[] = [];
          const allPLIs = uniqBy(
            differenceBy(res.data?.response?.content as any[], res.data.option as any[], 'id'),
            'productId'
          );
          if (pagination.page == 1) {
            allPLIs.unshift(...res.data.option);
          }
          each(allPLIs, (pli: IPriceListItem) => {
            const product: IProduct = find(allProductsQuery.data, (p) => p.id == pli.productId);
            if (product) {
              rows.push({ product, priceListItem: pli });
            }
          });

          setRowData(rows);
          setTotalElements(res.data?.response?.totalElements);
          allProductsRef.current = rows;
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedBundle, pagination]);

  useEffect(() => {
    if (gridApi.current && optionGrpAssocsQuery.data) {
      const exitedIds = [
        ...map(optionGrpAssocsQuery.data.optionGroups?.[0]?.options, (prod) => prod.id),
        ...map(editedBundle?.options, (op) => op.product.id)
      ];
      gridApi.current.forEachNode((node) => {
        if (exitedIds.includes(node?.data?.rowId)) {
          node.setSelected(true);
        }
      });
    }
    if (!isEmpty(optionGrpAssocsQuery.data?.optionGroups))
      setEditedBundle((prev) => ({ ...prev, groupAssociations: optionGrpAssocsQuery.data }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionGrpAssocsQuery, gridApi]);

  const handleSearchText = (val: string) => {
    if (val) {
      const filtered = allProductsRef.current.filter((r) => r.product.name.toLowerCase().includes(val.toLowerCase()));
      setRowData(filtered);
    } else {
      setRowData(allProductsRef.current);
    }
  };

  const handleNextStep = () => {
    if (gridApi.current) {
      const selectedOptions = gridApi.current?.getSelectedRows();
      const parentOptions = filter(selectedOptions, (op) => !op.parentRowId).map((op) => ({
        product: op.product,
        priceListItem: op.priceListItem,
        options: filter(selectedOptions, (c) => c.parentRowId == op.product.id)
      }));

      setEditedBundle((prev) => ({ ...prev, options: parentOptions }));
      onNextStep();
    }
  };
  const formatRowData = () => {
    return rowData.flatMap((item) => {
      const { listPrice, clp, defaultQuantity, currencyIsoCode } = item.priceListItem;

      return [
        {
          ...item,
          ...item.product,
          rowId: item.product.id,
          listPrice: listPrice || clp,
          defaultQuantity,
          currencyIsoCode,
          tree: [item.product.id],
          type: item.priceListItem.productType
        }
      ];
    });
  };

  const handlePaginationChange = (page: number, size: number) => {
    if (page != pagination.page || size != pagination.size) {
      setPagination({ page, size });
    }
  };

  return (
    <>
      {optionGrpAssocsQuery.isFetching && <Loading />}
      <div style={{ height: 'calc(100% - 36px)' }} className="pb-3">
        <CommonProductTable
          products={formatRowData()}
          filterSections={['type', 'tags', 'kvTags']}
          loading={optionGrpAssocsQuery.isFetching}
          metadata={[
            ...getProductOptionsMetadata().filter((field) => !['name', 'productFamily'].includes(field.name as string)),
            {
              name: 'defaultQuantity',
              type: FieldDataTypes.number,
              hide: false,
              isEditable: false,
              isViewable: true,
              span: 12
            }
          ]}
          rowIdField="rowId"
          groupSelectsChildren
          tableActionsProps={{ onSearchValueChange: handleSearchText }}
          treeDataFieldName="tree"
          autoGroupColumnDef={{
            field: 'name',
            headerName: 'Name',
            headerCheckboxSelection: true,
            cellRendererParams: { suppressCount: true, checkbox: true },
            minWidth: 270
          }}
          onSelectionChanged={(e) => setEditedBundle((prev) => ({ ...prev, options: e.api.getSelectedRows() }))}
          onGridReady={(e) => (gridApi.current = e.api)}
          onFirstDataRendered={(e) => {
            const exitedIds = [
              ...map(optionGrpAssocsQuery.data?.optionGroups?.[0]?.options, (prod) => prod.id),
              ...map(editedBundle?.options, (op) => op.product.id)
            ];
            const selectedNode: any = [];
            const nonSelectedNode: any = [];
            e.api.forEachNode((node) => {
              if (exitedIds.includes(node.data?.rowId)) {
                node.setSelected(true);
                selectedNode.push(node.data);
              } else {
                nonSelectedNode.push(node.data);
              }
            });
            e.api.setRowData([...selectedNode, ...nonSelectedNode]);
          }}
          paginationProps={{
            total: totalElements,
            current: pagination.page,
            defaultPageSize: pagination.size,
            onChange: handlePaginationChange
          }}
        />
      </div>
      <StepButtons onBack={onBackStep} onNext={handleNextStep} onCancel={onCancel} />
    </>
  );
};

export default BundleOptionsStep;
