import { differenceBy, filter, includes, isEmpty, map } from 'lodash';

import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import clmAPI from '@/redux/actions/clmAPI';
import cpqAPI from '@/redux/actions/cpqAPI';
import { ILineItem } from '@/types/catalog';
import { getUpsertQuoteLineItemPayload } from '@/utils/quoteUtils';

import useAppDispatch from './useAppDispatch';

const useUpsertLines = () => {
  const dispatch = useAppDispatch();

  const upsertQuoteLines = async (configurationId: string, lineItems: ILineItem[], quoteId: string) => {
    const _queryAPI = dispatch(cpqAPI.endpoints.getQuoteLineItemByQuoteId.initiate(quoteId));
    return _queryAPI.then(async (existingQuoteLines) => {
      const existingLineItemIds = map(existingQuoteLines?.data?.quoteLineItems, (lineItem) => lineItem.lineItemId);
      const filterLineItems = map(
        filter(lineItems, (lineItem) => !includes(existingLineItemIds, lineItem.lineItemId)),
        (e) => ({
          ...e,
          name: e.productName || e.name
        })
      );
      const toBeRemovedQuoteLines: any[] = differenceBy(
        existingQuoteLines?.data?.quoteLineItems,
        lineItems,
        'lineItemId'
      );

      // Using Subscription service for quoteline items: Start
      const deleteSubscriptionIds = toBeRemovedQuoteLines.map((quoteLine) => quoteLine?.quoteLineItemId);

      //Deleting quote line items before upserting
      await dispatch(cpqAPI.endpoints.deleteQuoteLineItems.initiate({ deleteSubscriptionIds }));

      const subscriptionPayload = getUpsertQuoteLineItemPayload(quoteId, configurationId, filterLineItems);

      // console.log({ subscriptionPayload });

      if (isEmpty(filterLineItems)) {
        return new Promise((resolve) => {
          resolve([]);
        });
      }
      const upsertQuoteLineItemResponse = await dispatch(
        cpqAPI.endpoints.upsertQuoteLineItem.initiate({ payload: subscriptionPayload })
      );

      await _queryAPI.refetch();
      dispatchResponseMessage({
        response: '',
        entity: 'Lineitems',
        messageType: 'info',
        name: '',
        infoMessage: <>Lineitems are upserted</>
      });
      _queryAPI.unsubscribe();
      return upsertQuoteLineItemResponse;
    });
  };

  const upsertContractLines = async (configurationId: string, lineItems: ILineItem[], contractId: string) => {
    const _queryAPI = dispatch(
      clmAPI.endpoints.getClmObject.initiate({
        pathName: `${ApiPathNames.Clm.contract_line_items_by_contractId}${contractId}`
      })
    );
    return _queryAPI.then(async (existingContractLines) => {
      const existingLineItemIds = map(existingContractLines?.data, (lineitem) => lineitem.lineItemId);
      const filterLineItems = filter(lineItems, (lineItem) => !includes(existingLineItemIds, lineItem.lineItemId));

      const subscriptionPayload = {
        configurationId,
        contractId,
        lineItems: filterLineItems
      };

      if (isEmpty(filterLineItems)) {
        return new Promise((resolve) => {
          resolve([]);
        });
      }
      const upsertContractLineItemResponse = await dispatch(
        clmAPI.endpoints.upsertContractLineItems.initiate(subscriptionPayload)
      );

      await _queryAPI.refetch();
      dispatchResponseMessage({
        response: '',
        entity: 'Lineitems',
        messageType: 'info',
        name: '',
        infoMessage: <>Lineitems are upserted</>
      });
      _queryAPI.unsubscribe();
      return upsertContractLineItemResponse;
    });
  };

  return { upsertQuoteLines, upsertContractLines };
};

export default useUpsertLines;
