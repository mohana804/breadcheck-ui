import { find, isArray, isEmpty, isString } from 'lodash';

import { IProduct } from '@/types/setup';

export const mapProductPayload = ({
  allProductFamilyItems,
  payload
}: {
  allProductFamilyItems: any[];
  payload: Partial<IProduct>;
}) => {
  const { productFamilyName, productFamilyId } = mapProductFamily({
    allProductFamilyItems,
    prodFamilyFormValue: payload.productFamilyId
  });
  let _payload = {
    ...payload,
    productFamilyName,
    productFamilyId
  };
  const prodCodeFormValue = payload.productCode;

  if (isArray(prodCodeFormValue) && !isEmpty(prodCodeFormValue)) {
    _payload = { ..._payload, productCode: prodCodeFormValue[0] };
  }
  if (isString(prodCodeFormValue)) {
    _payload = { ..._payload, productCode: prodCodeFormValue };
  }
  return _payload;
};

export const mapProductFamily = ({
  allProductFamilyItems,
  prodFamilyFormValue
}: {
  allProductFamilyItems: any[];
  prodFamilyFormValue: any;
}) => {
  let mappedValue: { existingFamily?: null; productFamilyName: null; productFamilyId: null } = {
    existingFamily: null,
    productFamilyName: null,
    productFamilyId: null
  };
  if (isArray(prodFamilyFormValue) && isEmpty(prodFamilyFormValue)) {
    mappedValue = {
      existingFamily: null,
      productFamilyName: null,
      productFamilyId: null
    };
  }
  if (isArray(prodFamilyFormValue) && !isEmpty(prodFamilyFormValue)) {
    const foundFamily = find(allProductFamilyItems, (each) => {
      return prodFamilyFormValue[0]?.toLowerCase() === each.id?.toLowerCase();
    });
    if (foundFamily) {
      mappedValue = {
        existingFamily: foundFamily,
        productFamilyName: foundFamily?.name,
        productFamilyId: foundFamily?.id
      };
    } else {
      mappedValue = {
        productFamilyName: prodFamilyFormValue[0],
        productFamilyId: null
      };
    }
  }
  if (isString(prodFamilyFormValue)) {
    const foundFamily = find(allProductFamilyItems, (each) => {
      return prodFamilyFormValue?.toLowerCase() === each.id?.toLowerCase();
    });
    mappedValue = {
      existingFamily: foundFamily,
      productFamilyName: foundFamily?.name,
      productFamilyId: foundFamily?.id
    };
  }
  return mappedValue;
};
