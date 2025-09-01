import React, { useEffect, useState } from 'react';

import { Form as AntForm, Flex, Tabs } from 'antd';
import { filter, find, isEmpty, map } from 'lodash';

import Form from '@/components/common/form/Form';
import Loading from '@/components/common/loading/Loading';
import { getCustomerCatalogMetadata } from '@/components/common/metadata/catalog/customerCatalog';
import { generateModalTitle } from '@/components/common/modal/helper';
import TableActions from '@/components/common/page/TableActions';
import Empty from '@/components/custom/Empty';
import Modal from '@/components/custom/Modal';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { LabelNames } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllCrmObjectsQuery, useGetCatalogObjectApiQuery } from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { ICategory } from '@/types/setup';

import TabContent from '../view/customerCatalog/TabContent';

type Props = {
  open: boolean;
  quote?: IQuote;
  onCancel: () => any;
};

const CustomerCatalogModal: React.FC<Props> = ({ open, quote, onCancel }) => {
  const [form] = AntForm.useForm();
  const accountIdValue = AntForm.useWatch('accountId', form);

  const [currentTab, setCurrentTab] = useState<any>(undefined);
  const [currentTabContent, setCurrentTabContent] = useState<any>(undefined);
  const [categoryModalState, setCategoryModalState] = useState<{ mode: Mode; data?: ICategory }>();
  const [openEditModal, setOpenEditModal] = useState(false);
  const [allCustomerCatalogTrees, setAllCustomerCatalogTrees] = useState<any[]>([]);
  // const [allCustomerCatalogTreesFilter, setAllCustomerCatalogTreesFilter] = useState<any[]>([]);
  const [newAssociatedCategories, setNewAssociatedCategories] = useState<any[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [pagination, setPagination] = useState<{ page: number; size: number }>({ page: 0, size: 20 });

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    {
      pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${accountIdValue}`
    },
    { skip: !accountIdValue }
  );
  const allProductsByCatalogIdQuery = useGetCatalogObjectApiQuery(
    {
      pathName: `${ApiPathNames.Catalog.catalog_products_lines}?catalogId=${currentTab}&page=${pagination.page}&size=${pagination.size}`
    },
    { skip: !currentTab }
  );
  console.log({ currentTabContent });

  useEffect(() => {
    const metadata = getCustomerCatalogMetadata({
      accountOptions: allAccountsQuery.data?.data,
      disableAccount: !!quote
    });
    const editFields = filter(metadata, (e: IMetadata) => !e?.hide);
    setFormItems(editFields);
  }, [allAccountsQuery, quote]);

  useEffect(() => {
    if (allCategoriesByAccountIdQuery.isSuccess) {
      const first = !isEmpty(allCategoriesByAccountIdQuery.data) && allCategoriesByAccountIdQuery.data[0];
      setCurrentTab(first.catalogId);
    }
  }, [allCategoriesByAccountIdQuery]);

  useEffect(() => {
    if (currentTab) {
      setCurrentTabContent(allProductsByCatalogIdQuery.data?.content);
    }
  }, [currentTab, allProductsByCatalogIdQuery]);

  useEffect(() => {
    if (!isEmpty(allCustomerCatalogTrees)) setCurrentTab((prev: any) => checkTab(prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCustomerCatalogTrees]);

  useEffect(() => {
    form.setFieldValue('isActive', true);
    if (quote) form.setFieldValue('accountId', quote.accountId);
  }, [quote, form]);

  // useEffect(() => {
  //   if (allCustomerCatalogs) {
  //     const result = [
  //       ...allCustomerCatalogs,
  //       ...map(newAssociatedCategories, (cate) => ({
  //         ...cate,
  //         title: cate.name,
  //         type: 'category',
  //         data: { ...cate },
  //         child: map(cate.associatedProducts, (prod) => ({ ...prod, data: prod, type: 'product' }))
  //       }))
  //     ];
  //     setAllCustomerCatalogTrees(result);
  //     setAllCustomerCatalogTreesFilter(result);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [allCustomerCatalogs, newAssociatedCategories, isFetching]);

  const handleCancel = () => {
    if (categoryModalState) {
      // close add category modal
      setCategoryModalState(undefined);
    } else {
      // close customer catalo modal
      allCategoriesByAccountIdQuery.refetch();
      setNewAssociatedCategories([]);
      if (openEditModal) {
        setOpenEditModal(false);
      } else onCancel();
    }
  };

  // eslint-disable-next-line no-unused-vars
  const handleCreateCategorySuccess = (cate: any) => {
    const existed = find(newAssociatedCategories, (_cate) => _cate.id == cate.id);
    if (!existed) {
      setNewAssociatedCategories((prev) => [{ ...cate, isNewCategory: true }, ...prev]);
    } else {
      setNewAssociatedCategories(newAssociatedCategories.map((c) => (c.id == cate.id ? { ...cate } : c)));
    }
  };

  // eslint-disable-next-line no-unused-vars
  const onDeleteNewAssociatedCategories = (id: any) => {
    setNewAssociatedCategories((prev) => prev.filter((category) => category.id !== id));
  };

  const handleRefetch = () => {
    allCategoriesByAccountIdQuery.refetch();
  };

  const checkTab = (id: string) => {
    const found = find(allCategoriesByAccountIdQuery, (c) => c.catalogId === id);
    return found && id ? id : allCategoriesByAccountIdQuery?.data?.catalogId;
  };

  return (
    <Modal
      width={1200}
      title={generateModalTitle(
        quote ? [LabelNames.offer_quote, quote.name, 'Customer Catalog'] : ['Customer Catalog']
      )}
      open={open}
      onCancel={handleCancel}
      footer={null}
    >
      {(allCategoriesByAccountIdQuery.isFetching || allAccountsQuery.isFetching) && <Loading />}
      <div className="w-[220px]">
        <Form formTitle="" form={form} fields={formItems} hideBtns />
      </div>
      {isEmpty(allCategoriesByAccountIdQuery.data) && (
        <Flex className="size-full items-center justify-center">
          <Empty />
        </Flex>
      )}
      {!isEmpty(allCategoriesByAccountIdQuery.data) && (
        <>
          <Flex className="justify-between">
            <Tabs
              className="w-[436px] [&_.ant-tabs-nav]:m-0"
              size="small"
              activeKey={currentTab}
              onChange={(key: any) => setCurrentTab(key)}
              items={[
                ...map(allCategoriesByAccountIdQuery.data, (e) => ({ key: e.catalogId, label: e.catalogName }))
              ].map((e) => ({
                id: e.key,
                key: e.key,
                label: e.label
              }))}
            />
            <span>
              <TableActions hiddenDropdown objectName="customerCatalog" onClickFilter={() => setShowFilter(true)} />
            </span>
          </Flex>

          <Flex vertical className="h-full relative">
            <div style={{ height: 'calc(100vh - 374px)' }}>
              <Flex className="h-full gap-2">
                <ProductFilterSidebar
                  show={showFilter}
                  onHide={() => setShowFilter(false)}
                  allProducts={[]}
                  setFilteredProducts={setAllCustomerCatalogTrees}
                  sectionsFields={['currencyIsoCode', 'accountName']}
                />

                {currentTab && (
                  <TabContent
                    pagination={pagination}
                    currentTabContent={currentTabContent}
                    handleRefetch={handleRefetch}
                    setPagination={setPagination}
                  />
                )}

                {/* {currentTab == CustomerCatalogLayoutType.Chart && (
                <ChartView
                  quote={quote}
                  onSubmitSuccess={handleCreateCategorySuccess}
                  customerCatalogs={allCustomerCatalogTrees}
                  onRefetchCustomerCatalogs={refetch}
                  onDeleteNewAssociatedCategories={onDeleteNewAssociatedCategories}
                />
              )} */}
              </Flex>
            </div>
          </Flex>
        </>
      )}
    </Modal>
  );
};

export default CustomerCatalogModal;
