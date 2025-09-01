'use client';

import React, { useEffect, useState } from 'react';

import { Form as AntForm, Spin, Alert } from 'antd';
import { filter, includes, map } from 'lodash';

import { setupTypeMapPath } from '@/components/setup/helper';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import {
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { SetupRenderType } from '@/types/setup';

import Form from './Form';
import { getCatalogProductMetadata } from '../metadata/catalog/catalog';
import { getClauseMetadata, getContractMetadata } from '../metadata/clm';
import {
  getAccountMetadata,
  getCampaignMetadata,
  getContactMetadata,
  getLeadMetadata,
  getOppMetadata
} from '../metadata/crm';
import { getQuoteMetadata } from '../metadata/pricing';
import { getProductMetadata } from '../metadata/setup';
import { getTemplateMetadata } from '../metadata/template';

type Props = {
  width?: string;
  metadata?: IMetadata[];
  objectName?: string;
  defaultValue?: any;
  // eslint-disable-next-line no-unused-vars
  onSearch: (values: any) => any;
};

const FilterForm: React.FC<Props> = ({ width, metadata, objectName, defaultValue, onSearch }) => {
  const [filterForm] = AntForm.useForm();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const kvKey = AntForm.useWatch('kvTags', filterForm);
  const contractType = AntForm.useWatch('type', filterForm);

  // Redux queries
  const allKvTagsQuery = useGetAllKvTagsQuery(
    {},
    {
      skip: !includes([EntityNames.Catalog.catalogProducts], objectName)
    }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allProductCodesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productCode });
  const allProductFamilyQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productFamily });
  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: objectName, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: !objectName }
  );
  const allAccountsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.accounts, page: 0, size: 999 },
    {
      skip: !includes(
        [
          EntityNames.Crm.account,
          EntityNames.Crm.contact,
          EntityNames.Crm.opportunity,
          EntityNames.Pricing.quote,
          EntityNames.Catalog.catalogProducts
        ],
        objectName
      )
    }
  );
  const allSetupObjectsQuery = useGetAllSetupObjectsQuery(
    { pathName: setupTypeMapPath[SetupRenderType.Category].getAllPathName },
    { skip: !EntityNames.Catalog.catalogProducts }
  );

  // Set default form values
  useEffect(() => {
    if (defaultValue) {
      filterForm.setFieldsValue(defaultValue);
    }
  }, [filterForm, defaultValue]);

  // Generate form items
  useEffect(() => {
    let generatedMetadata: IMetadata[] = [];
    if (metadata) {
      generatedMetadata = metadata;
    } else if (entityDefQuery?.isSuccess && objectName) {
      const accountOptions = allAccountsQuery.data?.data;
      const categoryOptions = allSetupObjectsQuery.data;
      const kvTagOptions = allKvTagsQuery.data?.content;
      const valuesOptions: any = (kvTagOptions?.find((op: any) => op.id === kvKey)?.values || []).map(
        (value: string) => ({ id: value, name: value })
      );

      switch (objectName) {
        case EntityNames.Crm.account:
          generatedMetadata = getAccountMetadata({
            accountOptions,
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        case EntityNames.Crm.opportunity:
          generatedMetadata = getOppMetadata({
            accountOptions,
            campaignOptions: [], // Replace with actual data if available
            leadOptions: [], // Replace with actual data if available
            opportunityOptions: [], // Replace with actual data if available
            tagOptions: [], // Replace with actual data if available
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data,
            stageOptionType: undefined // Adjust if needed
          });
          break;
        case EntityNames.Crm.campaign:
          generatedMetadata = getCampaignMetadata({
            accountOptions,
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        case EntityNames.Crm.contact:
          generatedMetadata = getContactMetadata({
            accountOptions,
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        case EntityNames.Crm.lead:
          generatedMetadata = getLeadMetadata({
            accountOptions,
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        case EntityNames.Setup.product: {
          const codeOptions = map(allProductCodesQuery?.data, (each) => ({
            key: each,
            value: each
          }));
          const familyOptions = allProductFamilyQuery?.data;
          generatedMetadata = getProductMetadata({
            codeOptions,
            entityDef: entityDefQuery?.data,
            familyOptions,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        }
        case EntityNames.Clm.clause:
          generatedMetadata = getClauseMetadata({
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        case EntityNames.Clm.contract:
          generatedMetadata = getContractMetadata({
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data,
            contractType
          });
          break;
        case EntityNames.Template.contract:
          generatedMetadata = getTemplateMetadata({
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        case EntityNames.Pricing.quote:
          generatedMetadata = getQuoteMetadata({
            accountOptions,
            entityDef: entityDefQuery?.data,
            selectionMap: selectOptionsQuery?.data
          });
          break;
        case EntityNames.Catalog.catalogProducts:
          generatedMetadata = getCatalogProductMetadata({
            accountOptions,
            categoryOptions,
            kvTagOptions,
            valuesOptions
          });
          break;
        default:
          break;
      }
    }

    // Filter and prepare form items, overriding hide, isDisabled, and isEditable
    const editFields: IMetadata[] = map(
      filter(generatedMetadata, (e: IMetadata) => e?.canFilter === true) as IMetadata[],
      (e: IMetadata) => ({
        ...e,
        rules: [],
        isDisabled: false,
        hide: false, // Ensure filterable fields are visible
        isEditable: true // Ensure filterable fields are editable
      })
    );
    setFormItems(editFields);
  }, [
    metadata,
    objectName,
    contractType,
    kvKey,
    allKvTagsQuery,
    entityDefQuery,
    allAccountsQuery,
    selectOptionsQuery,
    allProductCodesQuery,
    allProductFamilyQuery,
    allSetupObjectsQuery
  ]);

  // Handle form submission
  const handleFinish = (values: any) => {
    onSearch(values);
  };

  // Handle form reset
  const handleReset = () => {
    filterForm.resetFields();
    onSearch({}); // Trigger search with empty values
  };

  // Handle loading and error states
  if (entityDefQuery.isLoading || allAccountsQuery.isLoading || selectOptionsQuery.isLoading) {
    return (
      <div style={{ width: width || '710px', padding: 10 }}>
        <Spin tip="Loading filter form..." />
      </div>
    );
  }

  if (entityDefQuery.isError || allAccountsQuery.isError || selectOptionsQuery.isError) {
    return (
      <div style={{ width: width || '710px', padding: 10 }}>
        <Alert
          message="Error loading filter data"
          description={JSON.stringify({
            entityDefError: entityDefQuery.error,
            accountsError: allAccountsQuery.error,
            selectOptionsError: selectOptionsQuery.error
          })}
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div style={{ width: width || '710px', padding: 10 }}>
      {formItems.length === 0 && <Alert message="No filterable fields available" type="warning" showIcon />}
      <Form
        form={filterForm}
        fields={formItems}
        cancelText="Reset"
        submitText="Apply"
        onCancel={handleReset}
        onFinish={handleFinish}
        hideLabel={false}
      />
    </div>
  );
};

export default FilterForm;
