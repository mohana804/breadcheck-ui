'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { filter, includes } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getProductRuleMetadata } from '@/components/common/metadata/setup/productRule';
import ScrollSpy from '@/components/common/ScrollSpy';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IPriceRecipe, SetupRenderType } from '@/types/setup';

type Props = {
  params: Params;
};

const PriceRuleDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { token: themeToken } = theme.useToken();
  const { productRuleId } = params;
  const productRuleByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.productRule}/${productRuleId}` },
    { skip: !productRuleId }
  );
  const allProductsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });

  const [modalState, setModalState] = useState<{ mode: Mode; data: IPriceRecipe }>();
  const [allProductOptions, setAllProductOptions] = useState<any[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (allProductsQuery.isSuccess && allProductsQuery.data) {
      setAllProductOptions(allProductsQuery.data);
    }
  }, [allProductsQuery]);

  const handleAction = (mode: Mode) => {
    if (!productRuleByIdQuery?.data) return;

    setModalState({
      mode,
      data:
        mode === Mode.Edit
          ? {
              ...productRuleByIdQuery?.data,
              name: `Clone_${productRuleByIdQuery?.data?.name}`,
              displayName: `Clone_${productRuleByIdQuery?.data?.displayName}`
            }
          : productRuleByIdQuery?.data
    });
  };

  const handleBack = () => {
    router.push(RouteNames.Setup.productRule);
  };

  const handleEdit = () => {
    handleAction(Mode.Edit);
  };

  const handleDelete = () => {
    handleAction(Mode.Delete);
  };

  const handleReload = () => {
    // Implement reload logic
    console.log('Reloading data...');
  };

  const handleCloseModal = () => {
    setModalState(undefined);
  };

  if (!productRuleByIdQuery?.data) {
    return <div>Loading...</div>;
  }

  return (
    <CommonSetupLayout
      headingProps={{
        title: productRuleByIdQuery?.data?.name,
        onBack: handleBack,
        entityName: EntityNames.Setup.productRule,
        breadcrumb: [
          { title: 'Product Rule', href: '/dashboard/setup/productRule' },
          { title: productRuleByIdQuery?.data?.name }
        ],
        iconButtons: (common) => [common.onEdit(handleEdit), common.onDelete(handleDelete)]
      }}
      error={null}
      onReload={handleReload}
      onCloseModal={handleCloseModal}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.ProductRule } : undefined}
    >
      <Flex vertical gap={themeToken.padding} className="h-full overflow-auto">
        <ScrollSpy initialSection="General" sections={['General', 'Actions']} titles={['General', 'Actions']}>
          {[
            <Flex key="general" vertical gap={8} className="rounded-lg p-3">
              <DetailRenderer
                items={filter(getProductRuleMetadata(), (field) => !includes(['actions'], field.name))}
                numCols={2}
                objectDetail={productRuleByIdQuery?.data}
                selectionMap={selectOptionsQuery.data || {}}
              />
            </Flex>,

            // <Flex
            //   key="conditions"
            //   vertical
            //   gap={8}
            //   className="rounded-lg p-3"
            // >
            //   <Table
            //     table={{
            //       rowData: [],
            //       columnDefs: [
            //         { field: 'field', headerName: 'Field' },
            //         { field: 'operator', headerName: 'Operator' },
            //         { field: 'value', headerName: 'Value' }
            //       ]
            //     }}
            //   />
            // </Flex>,

            <Flex key="actions" vertical gap={8} className="rounded-lg p-3">
              <Table
                table={{
                  rowData: productRuleByIdQuery?.data?.actions,
                  columnDefs: [
                    {
                      field: 'productid',
                      headerName: 'Product',
                      cellRenderer: ({ value }: { value: string }) => {
                        const product = allProductOptions.find((p) => p.id === value);
                        return product ? product.name : value;
                      }
                    },
                    { field: 'field' },
                    { field: 'operator' },
                    { field: 'value' }
                  ]
                }}
              />
            </Flex>
          ]}
        </ScrollSpy>
      </Flex>
    </CommonSetupLayout>
  );
};

export default PriceRuleDetail;
