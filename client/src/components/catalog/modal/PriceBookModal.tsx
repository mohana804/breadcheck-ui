import React, { useEffect, useState } from 'react';

import { Form as AntdForm, Form } from 'antd';
import { each, filter, find, isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';

import { getCatalogMetadata } from '@/components/common/metadata/catalog/catalog';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllContractsQuery,
  useGetAllCrmObjectsQuery,
  useGetCatalogObjectApiQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { crm_types } from '@/types/api';
import { IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { mapKvTags, mapToFormKvTags } from '@/utils/tag';

type Props = {
  modalState?: { mode: Mode; data?: any } | undefined;
  ignoreNavigate?: boolean;
  onClose: () => any;
  onRefetch: () => any;
  // eslint-disable-next-line
  onSubmitSuccess?: (catalog: any) => void;
};

const PriceBookModal: React.FC<Props> = ({
  modalState,
  ignoreNavigate = false,
  onClose,
  onRefetch,
  onSubmitSuccess
}) => {
  // eslint-disable-next-line no-unused-vars
  const router = useRouter();
  const [form] = AntdForm.useForm();
  const currentAccountId = Form.useWatch('accountId', form);

  const [fields, setFields] = useState<IMetadata[]>([]);

  const allAccountsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.accounts, page: 0, size: 999 },
    { skip: !modalState }
  );
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 }, { skip: !modalState });
  const allCatalogsQuery = useGetCatalogObjectApiQuery({
    pathName: `${ApiPathNames.Catalog.catalog}`
  });
  const [filterCatalog, { isLoading: loadingCatalog }] = usePostSetupObjectMutation();

  const [upsertCatalog, { isLoading: upsertingCatalog }] = usePostSetupObjectMutation();

  useEffect(() => {
    if (modalState && modalState.data) {
      form.setFieldsValue({ ...modalState.data, kvTags: mapToFormKvTags(modalState.data.kvTags) });
    }
  }, [modalState, form]);

  useEffect(() => {
    (async () => {
      const kvTagOptions = allKvTagsQuery.data?.content;
      const valuesOptions: any = {};
      each(kvTagOptions, (option) => {
        valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });
      const accountPriceBookResponse: any = await filterCatalog({
        pathName: ApiPathNames.Catalog.catalog_filter + `?page=0&size=1`,
        payload: { accountId: currentAccountId, masterPriceBook: true }
      });
      const flds = getCatalogMetadata({
        accountOptions: allAccountsQuery.data?.data,
        contractOptions: filter(allContractsQuery?.data?.data, (c) => c.accountId == currentAccountId),
        kvTagOptions,
        valuesOptions,
        isMasterPriceBookDisabled: !isEmpty(accountPriceBookResponse.data?.content)
      }).filter((f) => f.isEditable);
      setFields(flds);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAccountsQuery, allContractsQuery, allKvTagsQuery, currentAccountId]);

  const handleCloseModal = () => {
    form.resetFields();
    onClose();
  };

  const handlleSubmit = async (values: any) => {
    const foundContract: IContract = find(allContractsQuery.data?.data, (cont) => cont.id === values.contractId);
    const payload = {
      ...modalState?.data,
      ...values,
      accountName: find(allAccountsQuery.data?.data, (acc) => acc.id === values.accountId)?.name,
      contracttName: foundContract?.name,
      validityDate: foundContract?.contractEndDate,
      kvTags: mapKvTags(allKvTagsQuery.data?.content, values.kvTags)
    };

    //
    const defaultCatalog = find(
      allCatalogsQuery.data,
      (ctl) => ctl.accountId == modalState?.data?.accountId && ctl.isDefault
    );
    if (defaultCatalog) {
      await upsertCatalog({ pathName: ApiPathNames.Catalog.catalog, payload: { ...defaultCatalog, isDefault: false } });
    }

    const response: any = await upsertCatalog({ pathName: ApiPathNames.Catalog.catalog, payload });
    const isSuccess = dispatchResponseMessage({ response, entity: 'Catalog', name: 'Catalog' });
    if (isSuccess && modalState?.mode === Mode.Create && !ignoreNavigate) {
      router.push('/dashboard/catalog/' + response?.data.id);
    }
    onSubmitSuccess?.(response?.data);
    onRefetch();
    handleCloseModal();
  };

  return (
    <ModalForm
      form={form}
      width={550}
      open={!!modalState}
      title={generateModalTitle([
        'Price Book',
        modalState?.mode === Mode.Create ? 'Create' : `Edit ${modalState?.data?.name}`
      ])}
      fields={fields}
      formTitle="Information"
      submitting={upsertingCatalog || allAccountsQuery.isFetching || loadingCatalog}
      onSubmit={handlleSubmit}
      onCancel={handleCloseModal}
    >
      {/* {!informationOnly && (
        <>
          <Title className="mb-2">Catalog Products</Title>
          <div style={{ height: '500px', overflow: 'hidden' }}>
            <CommonDragDropGrids
              entityName="product"
              dragDropData={filter(allProductsQuery.data, (prod: IProduct) =>
                [ProductType.Bundle.toLowerCase(), ProductType.CustomerBundle.toLowerCase()].includes(
                  prod.type.toLowerCase()
                )
              )}
              dropGridColumns={[getColumn('name', 'Products')]}
              sourceGridColumns={[getColumn('name', 'Products')]}
              selectedRows={selectedCBs}
              setSelectedRows={setSelectedCBs}
              uniqueFieldName="id"
              customBtn={{
                side: 'left',
                icon: <GoldOutlined />,
                disable: !currentAccountId,
                onClick: () => setOpenCustomerBundleModal(true),
                label: 'Add CFE'
              }}
            />
          </div>
        </>
      )} */}
    </ModalForm>
  );
};

export default PriceBookModal;
