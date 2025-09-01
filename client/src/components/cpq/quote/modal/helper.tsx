import { each } from 'lodash';

import { QuoteAddProductsStepRowData } from './QuoteFormModal';

export const formatQuoteAddProductsStepRowData = (rowData: QuoteAddProductsStepRowData[], type: 'table' | 'list') => {
  if (type == 'table') {
    return rowData.map((row) => ({
      ...row,
      ...row.product,
      type: row.priceListItem.productType,
      tree: [row.product.id],
      defaultQuantity: row.priceListItem.defaultQuantity,
      lineItemQuantity: row.bagLineItem?.quantity
    }));
  } else {
    const returnVal: any[] = [];
    each(rowData, (row) => {
      returnVal.push({
        ...row,
        ...row.product,
        tree: [row.product.id],
        type: row.priceListItem.productType,
        currencyIsoCode: row.priceListItem.currencyIsoCode,
        quantity: row.priceListItem.defaultQuantity,
        lineItemQuantity: row.bagLineItem?.quantity
      });
      returnVal.push({
        id: `Loading-parent-${row.product.id}`,
        name: 'Loading...',
        tree: [row.product.id, `Loading-parent-${row.product.id}`],
        loadingRow: true
      });
      // if (!isEmpty(row.optionGroups)) {
      // returnVal.push(
      //   ...flatMap(row.options, (option) => [
      //     {
      //       ...option,
      //       ...option.product,
      //       tree: [row.product.id, option.product?.id],
      //       data: option.product,
      //       currencyIsoCode: option.priceListItem?.currencyIsoCode,
      //       quantity: option.priceListItem?.defaultQuantity
      //     },
      //     ...map(option.options, (c) => ({
      //       ...c,
      //       ...c.product,
      //       tree: [row.product.id, option.product?.id, c.product?.id],
      //       data: c.product,
      //       currencyIsoCode: c.priceListItem?.currencyIsoCode,
      //       quantity: c.priceListItem?.defaultQuantity
      //     }))
      //   ])
      // );
      // } else
    });

    return returnVal;
  }
};
