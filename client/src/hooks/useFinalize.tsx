/* eslint-disable no-unreachable */

import { isEmpty } from 'lodash';

import clmAPI from '@/redux/actions/clmAPI';
import cpqAPI from '@/redux/actions/cpqAPI';
import { IBagConfig, ILineItem } from '@/types/catalog';
import { IQuote } from '@/types/cpq/quote';

import useAppDispatch from './useAppDispatch';
import { useBagActions } from './useBagActions';
import useUpsertLines from './useUpsertLines';

const useFinalize = () => {
  const dispatch = useAppDispatch();
  const { updateBag } = useBagActions();
  const { upsertQuoteLines, upsertContractLines } = useUpsertLines();

  const dispatchFinalize = async ({
    bagConfig,
    contractId,
    lineItems,
    quoteDetail
  }: {
    bagConfig: IBagConfig;
    contractId?: string;
    lineItems: ILineItem[];
    quoteDetail?: IQuote;
  }) => {
    if (!isEmpty(quoteDetail)) {
      const _quoteDetail = { ...quoteDetail };
      _quoteDetail.status = 'finalized';
      const upsertQuoteRef = dispatch(cpqAPI.endpoints.upsertQuote.initiate(_quoteDetail));
      //unsubscribing the query
      upsertQuoteRef.unsubscribe();
    }

    // Updating Finalize Status in the Bag Header
    const _bagConfig = { ...bagConfig };
    _bagConfig.quoteId = quoteDetail?.id;
    _bagConfig.contractId = contractId;

    updateBag(_bagConfig, lineItems, 'finalized');

    let performActionPromise;

    if (quoteDetail?.id) {
      //Upserting lineItems
      performActionPromise = await upsertQuoteLines(bagConfig?.id, lineItems, quoteDetail.id);
      //Fetching quotes(Since we are navigating to list after Finalize)
      const { refetch: refetchQuotes } = dispatch(cpqAPI.endpoints.getAllQuotes.initiate({}));
      refetchQuotes();
    }

    if (contractId) {
      performActionPromise = await upsertContractLines(bagConfig?.id, lineItems, contractId);
      //Fetching quotes(Since we are navigating to list after Finalize)
      const { refetch: refetchContracts } = dispatch(clmAPI.endpoints.getAllContracts.initiate({}));
      refetchContracts();
    }

    return performActionPromise;
  };

  return dispatchFinalize;
};

export default useFinalize;
