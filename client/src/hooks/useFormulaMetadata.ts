'use client';
import { useEffect, useState } from 'react';

import { map } from 'lodash';

import { useGetConfigFieldsByObjectQuery, useGetPricingFieldsByObjectQuery } from '@/redux/actions';

const useFormulaMetadata = ({ type }: { type: string }) => {
  const [account, setAccount] = useState<any>([]);
  const [contract, setContract] = useState<any>([]);
  const [quote, setQuote] = useState<any>([]);
  const [lineItem, setLineItem] = useState<any>([]);
  const [category, setCategory] = useState<any>([]);
  const [product, setProduct] = useState<any>([]);

  const accountFieldsQuery = useGetPricingFieldsByObjectQuery('Account');
  const contractFieldsQuery = useGetPricingFieldsByObjectQuery('Contract');
  const quoteFieldsQuery = useGetPricingFieldsByObjectQuery('Quote');
  const lineItemFieldsQuery = useGetPricingFieldsByObjectQuery('LineItem');
  const categoryFieldsQuery = useGetConfigFieldsByObjectQuery('Category');
  const productFieldsQuery = useGetConfigFieldsByObjectQuery('Product');

  useEffect(() => {
    if (accountFieldsQuery?.isSuccess) {
      const fields = map(accountFieldsQuery?.data, (eachFld) => {
        return { key: eachFld, id: eachFld, name: eachFld, label: eachFld };
      });
      setAccount(fields);
    }
  }, [accountFieldsQuery]);

  useEffect(() => {
    if (contractFieldsQuery?.isSuccess) {
      const fields = map(contractFieldsQuery?.data, (eachFld) => {
        return { key: eachFld, id: eachFld, name: eachFld, label: eachFld };
      });
      setContract(fields);
    }
  }, [contractFieldsQuery]);
  // console.log({ account });

  useEffect(() => {
    if (quoteFieldsQuery?.isSuccess) {
      const fields = map(quoteFieldsQuery?.data, (eachFld) => {
        return { key: eachFld, id: eachFld, name: eachFld, label: eachFld };
      });
      setQuote(fields);
    }
  }, [quoteFieldsQuery]);

  useEffect(() => {
    if (lineItemFieldsQuery?.isSuccess) {
      const fields = map(lineItemFieldsQuery?.data, (eachFld) => {
        return { key: eachFld, id: eachFld, name: eachFld, label: eachFld };
      });
      setLineItem(fields);
    }
  }, [lineItemFieldsQuery]);

  useEffect(() => {
    if (categoryFieldsQuery?.isSuccess) {
      const fields = map(categoryFieldsQuery?.data, (eachFld) => {
        return { key: eachFld, id: eachFld, name: eachFld, label: eachFld };
      });
      setCategory(fields);
    }
  }, [categoryFieldsQuery]);

  useEffect(() => {
    if (productFieldsQuery?.isSuccess) {
      const fields = map(productFieldsQuery?.data, (eachFld) => {
        return { key: eachFld, id: eachFld, name: eachFld, label: eachFld };
      });
      setProduct(fields);
    }
  }, [productFieldsQuery]);

  switch (type) {
    case 'contract':
      return contract;
    case 'organization':
      return contract;
    case 'account':
      return account;
    case 'quote':
      return quote;
    case 'lineItem':
      return lineItem;
    case 'category':
      return category;
    case 'product':
      return product;
    default:
      return [];
  }
};

export default useFormulaMetadata;
