import { each } from 'lodash';
import { useRouter } from 'next/navigation';

import {
  STATUS_ACCEPTED,
  STATUS_FINALIZED,
  STATUS_GENERATED,
  STATUS_PRESENTED,
  STATUS_VALIDATED
} from '@/components/cpq/quote/helper';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGenerateAssetLineItemsMutation,
  useGenerateContractFromQuoteMutation,
  usePostDocGenObjectMutation,
  useSendForApprovalMutation,
  useUpsertContractMutation,
  useUpsertQuoteMutation
} from '@/redux/actions';
import bagAPI from '@/redux/actions/bagAPI';
import { IContract } from '@/types/clm';
import { IQuote } from '@/types/cpq/quote';
import { getFlatLineItems } from '@/utils/bagUtils';

import useAppDispatch from './useAppDispatch';
import useFinalize from './useFinalize';

export const useGetContractAndQuoteActions = (entity: 'quote' | 'contract') => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const dispatchFinalize = useFinalize();

  const [generatePdfDoc] = usePostDocGenObjectMutation();
  const [upsertQuote] = useUpsertQuoteMutation();
  const [upsertContract] = useUpsertContractMutation();
  const [sendForApproval] = useSendForApprovalMutation();
  const [generateContractApi] = useGenerateContractFromQuoteMutation();
  const [generateAssetLineItems] = useGenerateAssetLineItemsMutation();

  const goListPage = () => {
    const link = entity == 'contract' ? '/dashboard/clm/contract' : '/dashboard/cpq/quote';
    router.push(link);
  };
  const goDetailPage = (id: string) => {
    const link = entity == 'contract' ? '/dashboard/clm/contract' : '/dashboard/cpq/quote';
    router.push(`${link}/${id}`);
  };

  const fetchBag = (configId: string) => {
    const getBagByConfigIdRef = dispatch(bagAPI.endpoints.getBagByConfigId.initiate(configId, { forceRefetch: true }));
    return getBagByConfigIdRef;
  };

  const getValidPayload = (payload: any) => {
    const dateFields = [
      'startDate',
      'endDate',
      'expirationDate',
      'amendmentEffectiveDate',
      'activatedDate',
      'createdDate',
      'companySignedDate',
      'contractStartDate',
      'contractEndDate',
      'customerSignedDate'
    ];
    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });
    return payload;
  };
  const dispatchUpsert = async (payload: IQuote | IContract) => {
    const validPayload = getValidPayload(payload);
    if (entity == 'quote') await upsertQuote(validPayload);
    if (entity == 'contract') await upsertContract(validPayload);
  };

  const finalize = async (data: IContract | IQuote) => {
    const payload = { ...data, status: STATUS_FINALIZED };
    await dispatchUpsert(payload);
    if (data.productConfigurationId) {
      const getBagByConfigIdRef = fetchBag(data.productConfigurationId);
      const bagResponse = await getBagByConfigIdRef;

      let isMDQ = false;
      if ('isMultiDimension' in data) {
        isMDQ = data?.isMultiDimension || false;
      }
      const lineItems = getFlatLineItems({ bagData: bagResponse?.data, isMDQ });

      const finalizeResponse = await dispatchFinalize({
        bagConfig: bagResponse?.data?.configuration,
        lineItems,
        ...(entity == 'quote' ? { quoteDetail: data as IQuote } : { contractId: data.id })
      });
      // postPricingEngineApi({
      //   pathName: 'finalizeQuote',
      //   payload: { parentConfiguationId: bagResponse?.data?.configuration?.id, status: 'contracted' }
      // });

      if (finalizeResponse !== 'Needs approval') {
        goDetailPage(data.id);
      }
    } else {
      dispatchResponseMessage({
        response: '',
        entity: 'Bag',
        messageType: 'warning',
        name: '',
        warningMessage: <>ProductConfigurationId is null !!! Cant call getBagByConfigId !!!</>
      });
    }
  };

  const accept = async (data: IContract | IQuote) => {
    const payload = { ...data, status: STATUS_ACCEPTED };
    await dispatchUpsert(payload);
    if (entity == 'quote') {
      await generateAssetLineItems({
        productConfigurationId: data.productConfigurationId,
        quoteId: data.id
      });
    }
    goDetailPage(data.id);
  };

  const generate = async (data: IQuote | IContract) => {
    const payload = { ...data, status: STATUS_GENERATED };
    await dispatchUpsert(payload);
    await generatePdfDoc({
      pathName: ApiPathNames.DocGen.pdf,
      requestBody: {
        recordData: { id: data.id },
        templateType: entity.toUpperCase()
      }
    });
    dispatchResponseMessage({
      response: '',
      entity: 'Contract',
      messageType: 'info',
      name: '',
      infoMessage: <>Contract document generation is in progress.</>
    });
    goDetailPage(data.id);
  };

  const present = async (data: IQuote | IContract) => {
    const payload = { ...data, status: STATUS_PRESENTED };
    await dispatchUpsert(payload);
    goDetailPage(data.id);
  };

  const submitForApproval = async (data: IQuote | IContract) => {
    await sendForApproval({
      targetObject: entity == 'contract' ? 'Contract' : 'Quote',
      targetObjectId: data.id
    });
    dispatchResponseMessage({
      response: '',
      entity: 'Approval',
      messageType: 'info',
      name: '',
      infoMessage: <>Submitted for approval process.</>
    });
    goDetailPage(data.id);
  };

  // only quote have this action
  const generateContract = async (data: IQuote | IContract) => {
    const payload = { ...data, status: 'contractCreated' };
    await dispatchUpsert(payload);
    await generateContractApi({ quoteId: data.id });
    dispatchResponseMessage({
      response: '',
      entity: 'Contract',
      messageType: 'info',
      name: '',
      infoMessage: <>Contract is generated, contract lines will be generated in the background!</>
    });
    goDetailPage(data.id);
  };

  // only contract have this action
  const validate = async (data: IQuote | IContract) => {
    const payload = { ...data, status: STATUS_VALIDATED };
    await dispatchUpsert(payload);
    goDetailPage(data.id);
  };

  return {
    goListPage,
    goDetailPage,
    actions: { accept, present, generate, finalize, generateContract, submitForApproval, validate }
  };
};
