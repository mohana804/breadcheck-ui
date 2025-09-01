import React, { useEffect, useState } from 'react';

import { Form } from 'antd';
import { each, filter, find, includes, isEmpty, map, startCase, uniqBy } from 'lodash';
import styled from 'styled-components';

import { getCustomerBundleMetadata } from '@/components/common/metadata/cpq/quote/customerBundleMetadata';
import { getCfeOntologyProductMetadata } from '@/components/common/metadata/metabench/ontologyProductMetadata';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import CategoryModal from '@/components/setup/category/CategoryModal';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllContractsQuery,
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetCatalogObjectApiQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  usePostMetabenchApiMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

import CFEForm from './JobCreateCFEDetailRenderer';
import PriceBookModal from './PriceBookModal';

type Props = {
  accountId?: string;
  cfeType: string;
  jobId: string;
  open: boolean;
  optionProducts: any[];
  onCancel: () => any;
  // eslint-disable-next-line no-unused-vars
  onCreateSuccess: (accountId: string) => any;
};

const StyledDiv = styled.div`
  .ag-row-group-leaf-indent span.ag-group-value {
    padding-left: 0.5rem;
  }
`;

const JobCreateCFEModal: React.FC<Props> = ({
  accountId,
  cfeType,
  jobId,
  open,
  onCancel,
  optionProducts,
  onCreateSuccess
}) => {
  // const dispatch = useDispatch();
  const [form] = Form.useForm();
  const currentAccountId = Form.useWatch('accountId', form);

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  // const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [newCategories, setNewCategories] = useState<any[]>([]);
  const [openCategoryModal, setOpenCategoryModal] = useState(false);
  const [openCatalogModal, setOpenCatalogModal] = useState(false);
  const [newCatalog, setNewCatalog] = useState<any>(undefined);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: 'Product Ontology',
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const accountsQuery = useGetAllCrmObjectsQuery({
    type: crm_types.accounts,
    page: 0,
    size: 999
  });
  const allProductCodesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productCode });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${currentAccountId}` },
    { skip: !currentAccountId }
  );
  const allCatalogsQuery = useGetCatalogObjectApiQuery({
    pathName: `${ApiPathNames.Catalog.catalog}?page=0&size=999`
  });
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });

  const [upsertOneToOneCFE, { isLoading: upsertingOneToOneCFE }] = usePostMetabenchApiMutation();

  useEffect(() => {
    if (accountId) {
      form.setFieldValue('accountId', accountId);
    }
  }, [accountId, form]);

  useEffect(() => {
    if (newCatalog) {
      form.setFieldValue('catalogId', newCatalog?.id);
      setNewCatalog(undefined);
    }
  }, [newCatalog, form]);

  useEffect(() => {
    console.log({ optionProducts });
    optionProducts.forEach((op) =>
      form.setFieldValue(op.productid_s, {
        productName: `${op.productdescription_s}-CFE`,
        productCode: `${op.productid_s}-CFE`,
        clp: op.clpunit_s || 0
      })
    );
  }, [form, optionProducts]);

  useEffect(() => {
    if (accountsQuery.isSuccess || allCategoriesByAccountIdQuery?.isSuccess) {
      form.setFieldValue('status', 'InPreparation');
      const codeOptions = map(allProductCodesQuery.data, (each) => ({ key: each, value: each }));
      const catalogOptions = map(
        filter(allCatalogsQuery.data, (each) => each?.accountId === currentAccountId),
        (each) => ({
          catalogId: each.id,
          catalogName: each.name
        })
      );
      const categoryOptions: any = [...newCategories];
      if (allCategoriesByAccountIdQuery?.data) {
        each(Object.values(allCategoriesByAccountIdQuery?.data), (catalog: any) => {
          each(catalog?.categories, (item) => {
            categoryOptions.push({ id: item.categoryId, name: item.categoryName });
          });
        });
      }

      const allMetadata = getCustomerBundleMetadata({
        codeOptions,
        currencyOptions: allCurrenciesQuery.data,
        selectionMap: selectOptionsQuery.data,
        accountOptions: accountsQuery?.data?.data,
        catalogOptions,
        categoryOptions: uniqBy(categoryOptions, 'id'),
        onClickAddCategory: () => setOpenCategoryModal(true),
        onClickAddCatalog: () => setOpenCatalogModal(true)
      });
      // eslint-disable-next-line no-unused-vars
      const nameField = {
        name: 'name',
        label: 'CFE Name',
        type: FieldDataTypes.input,
        hide: false,
        isEditable: true,
        rules: [{ required: true }],
        isViewable: true,
        span: 12
      };

      const commonFields = [
        ...filter(
          allMetadata,
          (field) =>
            field.isEditable && includes(['accountId', 'catalogId', 'categoryId', 'currencyId', 'status'], field.name)
        )
      ];

      let oneToOneCFEMetadata: IMetadata[] = [...commonFields];
      let oneToManyCFEMetadata: IMetadata[] = [...commonFields];
      if (accountId) {
        oneToOneCFEMetadata = map(oneToOneCFEMetadata, (fieldData) => {
          if (fieldData.name === 'accountId') {
            const _fieldData = { ...fieldData };
            _fieldData.isDisabled = true;
            return _fieldData;
          } else {
            return fieldData;
          }
        });
        oneToManyCFEMetadata = map(oneToManyCFEMetadata, (fieldData) => {
          if (fieldData.name === 'accountId') {
            const _fieldData = { ...fieldData };
            _fieldData.isDisabled = true;
            return _fieldData;
          } else {
            return fieldData;
          }
        });
      }
      setAllFields(
        (cfeType === 'oneToOneCFE' ? [...oneToOneCFEMetadata] : [...oneToManyCFEMetadata]).map((f) => ({
          ...f,
          rules: [
            {
              required: true,
              message: `Please select ${f.name === 'accountId' ? 'an' : 'a'} ${f.label || startCase(f.name as string)}`
            }
          ],
          span: 12
        }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    accountId,
    accountsQuery,
    allProductCodesQuery,
    allCatalogsQuery,
    allCategoriesByAccountIdQuery,
    cfeType,
    currentAccountId,
    selectOptionsQuery,
    newCategories,
    allContractsQuery,
    allCurrenciesQuery
  ]);

  const handleSubmit = async (values: any) => {
    // console.log({ values });

    const { accountId, catalogId, categoryId, currencyId, status } = values;
    const cfes = filter(optionProducts, (r) => r.tree?.length == 1);

    const foundCatalog: any = find(allCatalogsQuery?.data, (cat) => cat.id === catalogId);
    const foundContract: IContract = find(allContractsQuery.data?.data, (cont) => cont.id === foundCatalog.contractId);
    let invalidCfe = '';
    if (cfeType === 'manyToOneCFE') {
      for (const cfe of cfes) {
        if (values[cfe.productid_s].clp == 0) {
          invalidCfe = values[cfe.productid_s].productCode;
        }
      }
    }

    if (!isEmpty(invalidCfe)) {
      dispatchResponseMessage({
        entity: 'Invalid CLP',
        messageType: 'error',
        errorMessage: `CLP value of ${invalidCfe} is 0. Please fix data!`
      });
    } else {
      const payload = map(cfeType === 'oneToOneCFE' ? optionProducts : cfes, (cfe) => {
        const ids =
          cfeType === 'oneToOneCFE'
            ? [cfe.id]
            : filter(optionProducts, (r) => r.tree?.length > 1 && r.tree?.includes(cfe.rowId)).map((si) => si.id);
        return {
          ids,
          jobId,
          dataset: 'NSC DataSet',
          cfeCode: cfe.productid_s,
          cfeName: cfe.productdescription_s,
          accountId,
          catalogId,
          categoryId,
          currencyIsoCode: find(allCurrenciesQuery.data, (c) => c.id == currencyId)?.currencyIsoCode,
          // currencyIsoCode: foundCatalog?.data?.currencyIsoCode,
          accountName: find(accountsQuery?.data?.data, (ac) => ac.id === accountId)?.name,
          contractId: foundContract?.id,
          contracttName: foundContract?.name,
          status,
          validityDate: foundContract?.contractEndDate,
          type: cfeType === 'oneToOneCFE' ? 'onetoone' : 'onetomany',
          ...values[cfe.productid_s]
        };
      });
      const response: any = await upsertOneToOneCFE({ pathName: ApiPathNames.Catalog.create_one_to_one_CFE, payload });
      const success = dispatchResponseMessage({
        entity: 'CFE',
        response,
        successMessage: response?.data?.message,
        errorMessage: response?.data?.message || response?.error?.data?.data || 'CFE creation failed'
      });
      if (success) {
        onCreateSuccess(accountId);
        form.resetFields();
      }
    }
  };

  const onCategorySuccess = (newRecord: any) => {
    const updated: any[] = [...newCategories, ...[newRecord]];
    setNewCategories(updated);
    form.setFieldValue('categoryId', newRecord?.id);
  };

  return (
    <ModalForm
      open={open}
      form={form}
      title={generateModalTitle(['CFE', 'Creation'])}
      fields={allFields}
      formTitle="Details"
      onCancel={onCancel}
      onSubmit={handleSubmit}
      primaryActionLabel="Create"
      submitting={upsertingOneToOneCFE || allCategoriesByAccountIdQuery.isFetching || accountsQuery.isFetching}
    >
      <div style={{ height: 'calc(100vh - 364px)' }}>
        <Title className="mb-2">Product DS</Title>
        <StyledDiv style={{ height: 'calc(100% - 32px)' }}>
          <Table
            table={{
              rowData: optionProducts,
              columnDefs: mapTableColumns({
                fields: getCfeOntologyProductMetadata({ entityDef: entityDefQuery.data })
                // .filter(
                //   (f) => f.name !== 'productid_s'
                // )
              }),
              rowSelection: 'multiple',
              // treeData: true,
              // getDataPath: (data) => data.tree,
              // groupDefaultExpanded: 1,
              // autoGroupColumnDef: {
              //   field: 'productid_s',
              //   minWidth: 240,
              //   headerName: 'Product',
              //   checkboxSelection: true,
              //   headerCheckboxSelection: true
              // },
              rowMultiSelectWithClick: true,
              suppressRowClickSelection: true,
              // onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows()),
              groupDefaultExpanded: 1,
              masterDetail: true,
              isRowMaster: (data) => cfeType === 'oneToOneCFE' || !isEmpty(data.si),
              detailCellRenderer: CFEForm,
              //detailCellRendererParams: (params: any) => ({ params, cfeType}),
              detailRowHeight: 100
            }}
          />
        </StyledDiv>
      </div>
      <CategoryModal
        mode={Mode.Create}
        open={openCategoryModal}
        onClose={() => setOpenCategoryModal(false)}
        editedData={undefined}
        onSubmitSuccess={onCategorySuccess}
        includeCustomerBundle
      />
      <PriceBookModal
        key="catalog-modal-from-CFE-modal"
        modalState={openCatalogModal ? { mode: Mode.Create, data: { accountId: currentAccountId } } : undefined}
        ignoreNavigate={true}
        onClose={() => setOpenCatalogModal(false)}
        onRefetch={() => allCategoriesByAccountIdQuery.refetch()}
        onSubmitSuccess={(catalog: any) => setNewCatalog(catalog)}
      />
      ,
    </ModalForm>
  );
};

export default JobCreateCFEModal;
