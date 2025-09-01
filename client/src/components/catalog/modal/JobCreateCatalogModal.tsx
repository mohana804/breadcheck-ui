import React, { useEffect, useState } from 'react';

import { Form } from 'antd';
import { each, filter, find, includes, map } from 'lodash';

import { getCustomerBundleMetadata } from '@/components/common/metadata/cpq/quote/customerBundleMetadata';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import CategoryModal from '@/components/setup/category/CategoryModal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllCrmObjectsQuery,
  useGetCatalogObjectApiQuery,
  useGetMetabenchApiQuery,
  useGetSelectOptionsQuery,
  usePostMetabenchApiMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = {
  accountId?: string;
  catalogId?: string;
  open: boolean;
  jobId: string;
  source?: string;
  onCancel: () => any;
  // eslint-disable-next-line no-unused-vars
};

const JobCreateCatalogModal: React.FC<Props> = ({
  accountId: acId,
  catalogId: catId,
  open,
  jobId,
  source,
  onCancel
}) => {
  const [form] = Form.useForm();
  const currentAccountId = Form.useWatch('accountId', form);

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [openCategoryModal, setOpenCategoryModal] = useState(false);
  const [newCategories, setNewCategories] = useState<any[]>([]);
  const [newCatalog, setNewCatalog] = useState<any>(undefined);

  const accountsQuery = useGetAllCrmObjectsQuery({
    type: crm_types.accounts,
    page: 0,
    size: 999
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${currentAccountId}` },
    { skip: !currentAccountId }
  );
  const [convertJobToCatalog, { isLoading }] = usePostMetabenchApiMutation();

  useEffect(() => {
    if (newCatalog) {
      form.setFieldValue('catalogId', newCatalog?.id);
      setNewCatalog(undefined);
    }
  }, [newCatalog, form]);

  useEffect(() => {
    if (accountsQuery.isSuccess) {
      form.setFieldValue('accountId', acId);
      form.setFieldValue('catalogId', catId);
    }
  }, [form, accountsQuery, acId, catId]);

  useEffect(() => {
    if (accountsQuery.isSuccess || allCategoriesByAccountIdQuery?.isSuccess) {
      const catalogOptions = map(allCategoriesByAccountIdQuery.data, (each) => ({
        catalogId: each.catalogId,
        catalogName: each.catalogName
      }));
      const categoryOptions: any = [...newCategories];
      if (allCategoriesByAccountIdQuery?.data) {
        each(Object.values(allCategoriesByAccountIdQuery?.data), (catalog: any) => {
          each(catalog?.categories, (item) => {
            categoryOptions.push({ id: item.categoryId, name: item.categoryName });
          });
        });
      }

      let metadata = filter(
        getCustomerBundleMetadata({
          catalogOptions,
          selectionMap: selectOptionsQuery.data,
          accountOptions: accountsQuery?.data?.data,
          currencyOptions: allCurrenciesQuery.data
        }),
        (field) => field.isEditable && includes(['accountId', 'catalogId'], field.name)
      ).map((f) => ({ ...f, span: 24 }));

      if (acId || catId) {
        metadata = map(metadata, (fieldData) => {
          if (acId && fieldData.name === 'accountId') {
            const _fieldData = { ...fieldData };
            _fieldData.isDisabled = true;
            return _fieldData;
          } else if (catId && fieldData.name === 'catalogId') {
            const _fieldData = { ...fieldData };
            _fieldData.isDisabled = true;
            return _fieldData;
          } else {
            return fieldData;
          }
        });
      }

      setAllFields([...metadata]);
    }
  }, [
    acId,
    catId,
    accountsQuery,
    selectOptionsQuery,
    allCurrenciesQuery,
    allCategoriesByAccountIdQuery,
    newCategories,
    currentAccountId
  ]);

  const handleSubmit = async (values: any) => {
    // console.log({ values });
    const { accountId, catalogId, categoryId } = values;
    const payload = {
      jobId,
      dataset: 'Catalog DataSet',
      accountId,
      catalogId,
      categoryId,
      accountName: find(accountsQuery?.data?.data, (ac) => ac.id === accountId)?.name,
      referenceId: source === 'quote' ? 'BOM' : source === 'catalog-detail' ? catalogId : null
    };
    // console.log({ payload });
    const response: any = await convertJobToCatalog({
      pathName: ApiPathNames.Catalog.convert_to_customer_bundle,
      payload
    });
    dispatchResponseMessage({
      entity: 'Customer Catalog',
      response,
      successMessage: response?.data?.message,
      errorMessage: response?.data?.message || 'Customer Catalog creation failed'
    });
    form.resetFields();
    onCancel?.();
  };

  const onCategorySuccess = (newRecord: any) => {
    const updated: any[] = [...newCategories, ...[newRecord]];
    setNewCategories(updated);
    form.setFieldValue('categoryId', newRecord?.id);
  };

  return (
    <ModalForm
      width={500}
      open={open}
      form={form}
      title={generateModalTitle(['Job', 'Create Catalog'])}
      fields={allFields}
      formTitle="Details"
      onCancel={onCancel}
      onSubmit={handleSubmit}
      submitting={isLoading || allCategoriesByAccountIdQuery.isFetching || accountsQuery.isFetching}
      primaryActionLabel="Create"
    >
      <CategoryModal
        mode={Mode.Create}
        open={openCategoryModal}
        onClose={() => setOpenCategoryModal(false)}
        editedData={undefined}
        onSubmitSuccess={onCategorySuccess}
        includeCustomerBundle
      />
    </ModalForm>
  );
};

export default JobCreateCatalogModal;
