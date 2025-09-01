import React, { useEffect, useRef, useState } from 'react';

import { Form, FormInstance } from 'antd';
import { find, has, isArray, keys, map } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import {
  classificationL1Options,
  classificationL2Options,
  getCriteriaMetaDataFromRecipe
} from '@/components/common/metadata/setup';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetAllCrmObjectsQuery,
  useGetAllMetabenchObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetAttributeValuesByAttributeIdQuery,
  useGetBagApiQuery,
  useGetConfigFieldsByObjectQuery,
  useGetPricingFieldsByObjectQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';

type Props = {
  fieldName: string | number;
  criteriaName: any;
  groupIndex?: number;
  conditionIndex?: number;
  infoForm: FormInstance;
  isWorkflow?: boolean;
  isApprovalMatrix?: boolean;
};

const mapOptions = (options: string[]) => options?.map((op) => ({ selectValue: op, displayName: op }));
const CriteriaFields: React.FC<Props> = (props) => {
  const {
    fieldName,
    criteriaName,
    groupIndex,
    conditionIndex,
    infoForm,
    isWorkflow = false,
    isApprovalMatrix = false
  } = props;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const currentCriteria = isArray(criteriaName) ? criteriaName : [criteriaName];
  const currentObject = Form.useWatch(
    groupIndex
      ? [...currentCriteria, groupIndex, 'conditions', conditionIndex, 'object']
      : [...currentCriteria, fieldName, 'object'],
    infoForm
  );
  const currentField = Form.useWatch(
    groupIndex
      ? [...currentCriteria, groupIndex, 'conditions', conditionIndex, 'field']
      : [...currentCriteria, fieldName, 'field'],
    infoForm
  );
  const currentKvTagKey = Form.useWatch(
    groupIndex
      ? [...currentCriteria, groupIndex, 'conditions', conditionIndex, 'value', 'key']
      : [...currentCriteria, fieldName, 'value', 'key'],
    infoForm
  );
  const currentOperatorKey = Form.useWatch(
    groupIndex
      ? [...currentCriteria, groupIndex, 'conditions', conditionIndex, 'operator']
      : [...currentCriteria, fieldName, 'operator'],
    infoForm
  );
  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const objectType = useAppSelector((state) => state.workflow.objectType);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const quoteFieldsQuery = useGetPricingFieldsByObjectQuery('Quote');
  const productLineFieldsQuery = useGetConfigFieldsByObjectQuery('ProductLine');
  const accountFieldsQuery = useGetPricingFieldsByObjectQuery('Account');
  const lineItemFieldsQuery = useGetPricingFieldsByObjectQuery('LineItem');
  const contractFieldsQuery = useGetPricingFieldsByObjectQuery('Contract');
  const clauseFieldsQuery = useGetPricingFieldsByObjectQuery('Clause');
  const userFieldsQuery = useGetPricingFieldsByObjectQuery('User');
  const productFieldsQuery = useGetPricingFieldsByObjectQuery('Product');
  const lineItemsKvTagsQuery = useGetBagApiQuery({ pathName: ApiPathNames.Bag.line_items_by_kvTags });
  const atributesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.attribute });
  const currentAttribute = find(atributesQuery.data, (att) => att.name === currentKvTagKey);
  const allAttributeValuesQuery = useGetAttributeValuesByAttributeIdQuery(currentAttribute?.id, {
    skip: !currentKvTagKey || !currentAttribute,
    refetchOnMountOrArgChange: true
  });

  const allAccountsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.accounts, page: 0, size: 999 },
    { skip: currentObject !== 'productLine' && currentField !== 'accountId' }
  );
  const allCurrenciesQuery = useGetAllMetabenchObjectsQuery(
    { pathName: ApiPathNames.Metabench.currency },
    { skip: currentObject !== 'productLine' && currentField !== 'currencyIsoCode' }
  );
  const allKvTagsQuery = useGetAllKvTagsQuery(
    {},
    { skip: currentObject !== 'productLine' && currentField !== 'kvTags' }
  );
  const allCategoriesQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.category },
    {
      skip:
        currentObject !== 'productLine' && !['categoryName', 'categoryId', 'parentCategoryName'].includes(currentField)
    }
  );
  const allProductsQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.products },
    {
      skip: currentObject !== 'productLine' && !['productName', 'productId', 'parentProductId'].includes(currentField)
    }
  );
  const allProductCodesQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.productCode },
    { skip: currentObject !== 'productLine' && currentField !== 'productCode' }
  );
  const allProductFamiliesQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.productFamily },
    { skip: currentObject !== 'productLine' && currentField !== 'productFamily' }
  );

  // const metadata = useFormulaMetadata({ type: watched?.[fieldName]?.object });

  const previousObjectValue = useRef();
  const previousFieldValue = useRef();
  const previousOperatorValue = useRef();

  const getFieldValueName = (name: string) =>
    groupIndex
      ? [...currentCriteria, groupIndex, 'conditions', conditionIndex, name]
      : [...currentCriteria, fieldName, name];

  useEffect(() => {
    const objectFieldValue = infoForm.getFieldValue(getFieldValueName('object'));
    const previousValue = previousObjectValue.current;
    previousObjectValue.current = objectFieldValue;
    if (previousValue !== undefined && previousValue !== objectFieldValue) {
      infoForm.setFieldValue(getFieldValueName('field'), null);
      infoForm.setFieldValue(getFieldValueName('operator'), null);
      infoForm.setFieldValue(getFieldValueName('value'), null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conditionIndex, currentCriteria, fieldName, groupIndex, infoForm]);

  useEffect(() => {
    const fieldValue = infoForm.getFieldValue(getFieldValueName('field'));
    const previousValue = previousFieldValue.current;
    previousFieldValue.current = fieldValue;
    if (previousValue !== undefined && previousValue !== fieldValue) {
      infoForm.setFieldValue(getFieldValueName('operator'), null);
      infoForm.setFieldValue(getFieldValueName('value'), null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conditionIndex, criteriaName, currentField, fieldName, groupIndex, infoForm]);

  useEffect(() => {
    const fieldValue = infoForm.getFieldValue(getFieldValueName('operator'));
    const previousValue = previousOperatorValue.current;
    previousOperatorValue.current = fieldValue;
    if (previousValue !== undefined && previousValue !== fieldValue) {
      infoForm.setFieldValue(getFieldValueName('value'), null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conditionIndex, criteriaName, currentField, fieldName, groupIndex, infoForm]);

  useEffect(
    () => {
      if (
        quoteFieldsQuery.data ||
        accountFieldsQuery.data ||
        productLineFieldsQuery.data ||
        lineItemFieldsQuery.data ||
        contractFieldsQuery.data ||
        lineItemsKvTagsQuery.data ||
        productFieldsQuery.data ||
        userFieldsQuery.data ||
        clauseFieldsQuery.data
      ) {
        const fieldOptionsMap: Record<string, { selectValue: string; displayName: string }[]> = {
          quote: mapOptions(quoteFieldsQuery.data),
          account: mapOptions(accountFieldsQuery.data),
          productLine: mapOptions(productLineFieldsQuery.data),
          lineItem: mapOptions(lineItemFieldsQuery.data),
          contract: mapOptions(contractFieldsQuery.data),
          clause: mapOptions(clauseFieldsQuery.data),
          user: mapOptions(userFieldsQuery.data),
          product: mapOptions(productFieldsQuery.data)
        };

        let kvTagOptions = [];
        if (currentObject == 'productLine') {
          kvTagOptions = allKvTagsQuery?.data?.content?.map((kv: any) => ({
            id: kv.name,
            name: kv.name,
            values: kv.values
          }));
        } else if (currentObject == 'lineItem') {
          kvTagOptions = keys(lineItemsKvTagsQuery?.data)?.map((kv: any) => ({
            id: kv,
            name: kv,
            values: lineItemsKvTagsQuery?.data[kv]
          }));
        }
        const kvTagValueOptions: { id: string; name: string }[] =
          find(kvTagOptions, (kv) => kv.id == currentKvTagKey)?.values?.map((value: string) => ({
            id: value,
            name: value
          })) || [];

        const productLineValueOptionsMap: Record<string, { id: string; name: string }[]> = {
          classificationL1: classificationL1Options,
          classificationL2: classificationL2Options,
          accountId: allAccountsQuery.data?.data,
          currencyIsoCode: map(allCurrenciesQuery.data, (c) => ({ id: c.id, name: c.currencyDisplayName })),
          kvTags: kvTagValueOptions,
          categoryName: map(allCategoriesQuery.data, (c) => ({ id: c.name, name: c.name })),
          parentCategoryName: map(allCategoriesQuery.data, (c) => ({ id: c.name, name: c.name })),
          categoryId: allCategoriesQuery.data,
          productName: map(allProductsQuery.data, (c) => ({ id: c.name, name: c.name })),
          productId: allProductsQuery.data,
          parentProductId: allProductsQuery.data,
          productCode: map(allProductCodesQuery.data, (c) => ({ id: c, name: c })),
          productFamily: allProductFamiliesQuery.data,
          model: map(selectOptionsQuery.data?.[SelectionNames.Setup.Product.model], (e) => ({
            id: e.selectValue,
            name: e.displayName
          })),
          productType: map(selectOptionsQuery.data?.[SelectionNames.Setup.Product.type], (e) => ({
            id: e.selectValue,
            name: e.displayName
          }))
        };

        const fieldOptions = currentObject ? fieldOptionsMap[currentObject.toLowerCase()] : [];
        let valueOptions =
          currentObject == 'productLine' && has(productLineValueOptionsMap, currentField)
            ? productLineValueOptionsMap[currentField]
            : undefined;
        // console.log({ currentField, options: valueOptions });

        if (currentObject === 'lineItem' && currentField === 'kvTags') {
          valueOptions = kvTagValueOptions;
        }
        const metadata = getCriteriaMetaDataFromRecipe({
          criteriaName: currentCriteria,
          fieldOptions,
          currentField,
          valueOptions,
          kvTagOptions,
          attributes: atributesQuery.data,
          attributeValues: allAttributeValuesQuery.data,
          currentObject,
          parentFields: [...currentCriteria, fieldName],
          isWorkflow,
          objectType,
          isApprovalMatrix,
          currentOperatorKey
        }).map((f) => ({
          ...f,
          name: [fieldName].concat(isArray(f.name) ? f.name : [f.name])
        }));
        setAllFields(metadata);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      fieldName,
      currentField,
      criteriaName,
      currentObject,
      quoteFieldsQuery,
      accountFieldsQuery,
      productLineFieldsQuery,
      contractFieldsQuery,
      lineItemFieldsQuery,
      allCurrenciesQuery,
      allAccountsQuery,
      allKvTagsQuery,
      allCategoriesQuery,
      allProductsQuery,
      allProductCodesQuery,
      allProductFamiliesQuery,
      selectOptionsQuery,
      currentKvTagKey,
      lineItemsKvTagsQuery,
      isWorkflow,
      atributesQuery
    ]
  );

  return <FormItemsRenderer form={infoForm} fields={allFields} rowGutter={8} />;
};

export default CriteriaFields;
