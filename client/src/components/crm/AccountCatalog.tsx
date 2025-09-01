'use client';

import React, { useEffect, useRef, useState } from 'react';

import { EditOutlined } from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { Flex, Form, Modal } from 'antd';
import { find, map } from 'lodash';

import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetCrmObjectQuery, usePostCrmObjectMutation, usePostSetupObjectMutation } from '@/redux/actions';
import { IAccount } from '@/types/crm/account';

import ErrorResult from '../common/ErrorResult';
import { getAccountCatalogMetadata } from '../common/metadata/crm';
import { mapTableColumns } from '../common/table/tableHelper';
import Button from '../custom/Button';
import { Title } from '../custom/Typography';

type Props = {
  account: IAccount;
};

const AccountCatalog: React.FC<Props> = ({ account }) => {
  const gridApiRef = useRef<GridApi | null>(null);
  const [form] = Form.useForm();

  const [openModal, setOpenModal] = useState<boolean>(false);
  const [searchText, setSearchText] = useState('');
  const [catalogsResponse, setCatalogResponse] = useState<{ content: any[]; totalElements: number }>();

  const accountCatalogQuery = useGetCrmObjectQuery(
    {
      pathName: `${ApiPathNames.Crm.account_hierarchy_by_accountId}/${account?.id}?relationshipType=Catalog`
    },
    { skip: !account?.id }
  );
  const [upsertAccountCatalog] = usePostCrmObjectMutation();
  const [postSetupObject, { error, isError, isLoading }] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      const response: any = await postSetupObject({
        pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=99`,
        payload: { name: searchText }
      });
      setCatalogResponse(response.data);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useEffect(() => {
    if (gridApiRef.current) {
      gridApiRef.current.setQuickFilter(searchText);
    }
  }, [searchText]);

  const handleSubmit = async () => {
    const _selectedCatalogs = gridApiRef?.current?.getSelectedRows();

    const payload = map(_selectedCatalogs, (catalog) => {
      const found = find(accountCatalogQuery.data, (item) => item.referenceId === catalog.id);
      return {
        ...found,
        accountId: account?.id,
        accountNumber: account?.accountNumber,
        catalogName: catalog.name,
        referenceId: catalog.id,
        relationshipType: 'Catalog'
      };
    });

    const response: any = await upsertAccountCatalog({
      pathName: ApiPathNames.Crm.account_hierarchy,
      requestBody: payload
    });
    dispatchResponseMessage({ response, entity: 'Account Catalog' });
    setOpenModal(false);
    form.resetFields();
  };

  const handleCheckAssociatedFeatures = (api: GridApi) => {
    if (!api || !api.getRowNode) return;
    const existingIds = map(accountCatalogQuery.data, (catalog) => catalog.id);
    api.forEachNode((node) => {
      node.setSelected(false);
      // If the node's data id is in the existingIds, select it
      if (existingIds.includes(node.data?.id)) {
        node.setSelected(true);
      }
    });
  };

  return (
    <>
      {openModal && (
        <Modal
          width={750}
          open={openModal}
          title="Associate Catalogs"
          onCancel={() => setOpenModal(false)}
          footer={null}
        >
          <div style={{ height: '450px' }} className="pb-3">
            {isError && <ErrorResult error={error} errorMessage="Error while fetching Catalog data!" />}
            <Table
              loading={isLoading}
              table={{
                rowData: catalogsResponse?.content || [],
                columnDefs: mapTableColumns({
                  fields: getAccountCatalogMetadata({ isEdit: true })
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                // suppressRowClickSelection: true,
                onFirstDataRendered: (e) => handleCheckAssociatedFeatures(e.api),
                // onRowDataUpdated: (e) => handleCheckAssociatedFeatures(e.api),
                onGridReady: (e) => {
                  gridApiRef.current = e.api;
                }
                // overviewWidth: '450px'
              }}
              tableActionsProps={{
                hiddenDropdown: true,
                leftActions: <Title>Columns</Title>,
                onSearchValueChange: setSearchText
              }}
            />
          </div>
          <div>
            <Flex justify="flex-end" gap="small" className="w-full">
              <Button onClick={() => setOpenModal(false)} type="default">
                Cancel
              </Button>
              <Button onClick={handleSubmit} type="primary">
                Submit
              </Button>
            </Flex>
          </div>
        </Modal>
      )}
      <Flex align="center" justify={'flex-end'} className="mb-2">
        <Button type="primary" icon={<EditOutlined />} onClick={() => setOpenModal(true)}>
          Associate Catalog
        </Button>
      </Flex>
      <Table
        loading={accountCatalogQuery.isFetching}
        table={{
          columnDefs: mapTableColumns({
            fields: getAccountCatalogMetadata({ isEdit: false })
          }),
          rowData: accountCatalogQuery.data || []
        }}
        tableActionsProps={{
          hiddenDropdown: true,
          leftActions: <Title>Columns</Title>,
          onSearchValueChange: setSearchText
        }}
      />
    </>
  );
};

export default AccountCatalog;
