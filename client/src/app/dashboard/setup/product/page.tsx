'use client';
import React, { useEffect, useState } from 'react';

import { find, isEmpty, omit } from 'lodash';
import { useRouter } from 'next/navigation';

import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import CommonProductTable from '@/components/setup/product/CommonProductTable';
import ProductLayout from '@/components/setup/product/ProductLayout';
import { ApiPathNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useCloneSetupObjectMutation,
  useDeleteSetupObjectByIdsMutation,
  useGetMetabenchApiQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IProduct } from '@/types/setup/product';

const Product: React.FC = () => {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [mode, setMode] = useState<Mode>();
  const [allProductsRes, setAllProductRes] = useState<any>();
  const [editedData, setEditedData] = useState<IProduct>();
  const [selectedRows, setSelectedRows] = useState<IProduct[]>([]);
  const [triggerRefetch, setTriggerRefetch] = useState(0);
  const [filterOptions, setFilterOptions] = useState<any>({ page: 0, size: 20 });

  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=product`
  });
  const [cloneProd] = useCloneSetupObjectMutation();
  const [filterProduct, { data: allProductResponse, isError, isLoading, error }] = usePostSetupObjectMutation();
  const [deleteProduct] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    const clonedFilterOptions = { ...filterOptions };
    const payload = Object.fromEntries(
      Object.entries({ ...omit(clonedFilterOptions, 'page', 'size') }).filter(
        // eslint-disable-next-line no-unused-vars
        ([_, value]) => !!value && !isEmpty(value)
      )
    );
    filterProduct({
      pathName: `${ApiPathNames.Setup.products}/filter?page=${filterOptions.page}&size=${filterOptions.size}&sort=string`,
      payload: { isActive: true, ...payload }
    });
  }, [filterProduct, filterOptions, triggerRefetch]);

  useEffect(() => {
    if (allProductResponse) {
      setAllProductRes(allProductResponse);
    }
  }, [allProductResponse]);

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      const ids = selectedRows.map((item) => item.id);
      const response = await deleteProduct({
        payload: ids,
        pathName: ApiPathNames.Setup.products,
        getAllPathName: ApiPathNames.Setup.products
      });
      dispatchResponseMessage({ response, entity: 'Product(s)', type: 'delete' });
      setSelectedRows([]);
    }
  };

  const handleOpenModal = (data: IProduct, type: Mode) => {
    if (Mode.View === type) {
      setEditedData(data);
      router.push(`product/${data.id}?model=${data?.model}`);
    } else {
      if (data) {
        setMode(type);
        setEditedData(data);
      }
    }
  };

  const handleRefetch = () => {
    setTriggerRefetch((prev) => prev + 1);
  };

  // eslint-disable-next-line no-unused-vars
  const handleClone = async (data: IProduct) => {
    const response = await cloneProd({
      model: data.model,
      pathName: `${ApiPathNames.Setup.products_clone}${data.id}`
    });
    const isSuccess = dispatchResponseMessage({
      entity: 'Clone Product',
      response,
      successMessage: (
        <>
          Product <b>{data.name}</b> has been cloned successfully
        </>
      ),
      errorMessage: (
        <>
          Clone Product <b>{data.name}</b> failed
        </>
      )
    });
    if (isSuccess) handleRefetch();
  };

  const handlePaginationChange = (page: number, size: number) => {
    setFilterOptions((prev: any) => ({ ...prev, page: page - 1, size }));
  };

  return (
    <>
      {/* {openSimpleProductModal && (
        <SimpleProductModal
          open={openSimpleProductModal}
          onClose={() => setOpenSimpleProductModal(false)}
          onRefetch={handleRefetch}
        />
      )} */}

      <ProductLayout
        mode={mode}
        openedFormType={ProductRenderType.Product}
        editedData={editedData}
        product={editedData}
        onCloseModal={() => setMode(undefined)}
        onRefetchData={handleRefetch}
      >
        {(isLoading || objectSettingsQuery.isFetching) && <Loading />}
        {isError && <ErrorResult error={error} errorMessage="Error while fetching Products data!" />}
        <CommonProductTable
          hideFilter
          hideDefaultTableActions
          products={allProductsRes?.content}
          objectSettings={
            find(objectSettingsQuery.data, (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'product')
              ?.listFields
          }
          rowActions={{
            // onClone: handleClone,
            onEdit: (data) => handleOpenModal(data, Mode.Edit),
            onDelete: (data) => handleOpenModal(data, Mode.Delete)
          }}
          tableActionsProps={{
            onFilter: (options: any) => setFilterOptions((prev: any) => ({ ...prev, ...options })),
            onSearchValueChange: (val) => setFilterOptions((prev: any) => ({ ...prev, name: val || '' })),
            onExecuteBulkActions: handleExecuteBulkAction,
            onReload: handleRefetch
            // dropdownOptions: [
            //   {
            //     key: 'Add-Simple-Product',
            //     label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Quick</Text>,
            //     icon: <PlusOutlined className="text-sm mr-2" />,
            //     onClick: () => setOpenSimpleProductModal(true)
            //   }
            // ]
          }}
          paginationProps={{
            total: allProductsRes?.totalElements,
            current: filterOptions.page + 1,
            defaultPageSize: filterOptions.size,
            onChange: handlePaginationChange
          }}
        />
      </ProductLayout>
    </>
  );
};

export default Product;
