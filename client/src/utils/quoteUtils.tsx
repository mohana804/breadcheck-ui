import { map } from 'lodash';

import { ILineItem } from '@/types/catalog';
import { IQuote } from '@/types/cpq/quote';

export const getQuotePayload = ({
  status = 'draft',
  quoteId,
  quoteData,
  productConfigurationId
}: {
  status?: string;
  quoteId: string;
  quoteData: IQuote;
  productConfigurationId?: string;
}) => {
  const _quoteData = { ...quoteData };
  if (_quoteData.startDate && _quoteData.endDate) {
    _quoteData.startDate = Math.floor(new Date(_quoteData.startDate).getTime());
    _quoteData.endDate = Math.floor(new Date(_quoteData.endDate).getTime());
  }
  if (_quoteData.startDate) {
    _quoteData.startDate = Math.floor(new Date(_quoteData.startDate).getTime());
  }
  if (_quoteData.endDate) {
    _quoteData.endDate = Math.floor(new Date(_quoteData.endDate).getTime());
  }
  if (_quoteData.expirationDate) {
    _quoteData.expirationDate = Math.floor(new Date(_quoteData.expirationDate).getTime());
  }
  return {
    ..._quoteData,
    ...(productConfigurationId && { productConfigurationId }),
    id: quoteId,
    status
  };
};

export const getUpsertQuoteLineItemPayload = (quoteId: string, configurationId: string, allLineItems: ILineItem[]) => {
  const quoteLines = map(allLineItems, (lineItem) => ({ lineItem: lineItem, quoteLineItemId: '' }));
  return {
    productConfigurationId: configurationId,
    quoteId: quoteId,
    quoteLineItems: quoteLines
  };
};
