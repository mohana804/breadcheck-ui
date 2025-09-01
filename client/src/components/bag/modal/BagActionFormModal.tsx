import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import dayjs from 'dayjs';
import { each, filter, find, has, map } from 'lodash';

import Form from '@/components/common/form/Form';
import Loading from '@/components/common/loading/Loading';
import { getQuoteMetadata } from '@/components/common/metadata/pricing/quote.metadata';
import { generateModalTitle } from '@/components/common/modal/helper';
import { STATUS_FINALIZED } from '@/components/cpq/quote/helper';
import Modal from '@/components/custom/Modal';
import { LabelNames } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useBagActions } from '@/hooks/useBagActions';
import useCatalog from '@/hooks/useCatalog';
import { useGetContractAndQuoteActions } from '@/hooks/useContractAndQuoteActions';
import { useGetAllSetupObjectsQuery, useGetAllTagsQuery } from '@/redux/actions';
import { useGetAllContractsQuery } from '@/redux/actions/clmAPI';
import { useGetAllQuotesQuery, useUpsertQuoteMutation } from '@/redux/actions/cpqAPI';
import { useGetAllCrmObjectsQuery } from '@/redux/actions/crmAPI';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import {
  useGetAllMetabenchObjectsQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions/metabenchAPI';
import { useGetAllRbacObjectsQuery } from '@/redux/actions/rbacAPI';
import { crm_types } from '@/types/api';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IPriceListItem, IProduct } from '@/types/setup';
import { mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

export type QuoteAddProductsStepRowData = {
  productLine: any;
  product: IProduct;
  bagLineItem: ILineItem | undefined;
  priceListItem: IPriceListItem;
  optionGroups: { name: string; options: any[] }[];
  // options: {
  //   product: IProduct | undefined;
  //   priceListItem: IPriceListItem | undefined;
  //   options: {
  //     product: IProduct | undefined;
  //     priceListItem: IPriceListItem | undefined;
  //   }[];
  // }[];
};

type Props = {
  editedData?: any;
  mode?: Mode;
  open: boolean;
  refreshOpps?: boolean;
  onClose: () => any;
  onRefetchData?: () => any;
};

const dateFields: string[] = ['endDate', 'expirationDate', 'startDate'];

const BagActionFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose } = props;
  const { bagData, addingToBag, setQuote, setBagData } = useCatalog();
  const { updateBag } = useBagActions();
  const { goDetailPage: goQuoteDetail, actions } = useGetContractAndQuoteActions('quote');
  const [form] = AntForm.useForm<any>();

  const accountId = AntForm.useWatch('accountId', form);

  const [updatedInformation, setUpdatedInformation] = useState<any>();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const quoteEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Pricing.quote, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: !mode }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 }, { skip: !mode });
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allCurrenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const allOppsQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 }, { skip: !mode });
  const allQuotesQuery = useGetAllQuotesQuery({});
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const allProfilesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.priceProfile });

  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allCurrencyIsoCodesQuery = useGetAllMetabenchObjectsQuery({
    pathName: ApiPathNames.Metabench.currency_all
  });

  const [upsertQuote, { isLoading: upsertingQuote }] = useUpsertQuoteMutation();

  const handleSetFieldsValue = (data: any) => {
    form.setFieldsValue({
      ...data,
      status: data?.status || 'draft',
      tags: map(data?.tags, (tag) => tag.id),
      kvTags: mapToFormKvTags(editedData?.kvTags)
    });
    each(dateFields, (field: string) => {
      if (has(data, field)) {
        form.setFieldValue(field, data?.[field] ? dayjs(data?.[field]) : dayjs());
      }
    });
  };

  useEffect(() => {
    if (editedData?.id && mode === Mode.Edit) setQuote(editedData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, editedData]);

  useEffect(() => {
    if (!accountId && editedData) {
      handleSetFieldsValue(editedData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formItems]);

  // Add productConfigurationId in Offer when first create (dont have productConfigurationId)
  useEffect(() => {
    (async () => {
      if (
        bagData &&
        updatedInformation &&
        !updatedInformation.productConfigurationId &&
        updatedInformation.id === bagData.configuration.quoteId
      ) {
        // console.log({ bagData, updatedInformation });
        const response: any = await upsertQuote({
          ...updatedInformation,
          productConfigurationId: bagData.configuration.id
        });
        setUpdatedInformation(response.data);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bagData, updatedInformation]);

  useEffect(() => {
    // if (quoteEntityDefQuery?.isSuccess) {
    const accountOptions = allAccountsQuery?.data?.data;
    const contractOptions = allContractsQuery?.data?.data;
    const oppOptions = filter(allOppsQuery?.data?.data, (opp) => opp.accountId === accountId);
    const profileOptions = allProfilesQuery?.data;
    const tagOptions = allTagsQuery?.data;
    const kvTagOptions = allKvTagsQuery?.data?.content;
    const currencyOptions = allCurrenciesQuery.data;

    const valuesOptions: any = {};
    each(kvTagOptions, (option) => {
      valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
    });
    let editFields = [];
    const metadata = getQuoteMetadata({
      accountOptions,
      contractOptions,
      entityDef: quoteEntityDefQuery?.data,
      oppOptions,
      profileOptions,
      selectionMap: selectOptionsQuery?.data,
      tagOptions,
      currencyOptions,
      kvTagOptions,
      valuesOptions
    });
    editFields = filter(metadata, (e: IMetadata) => e.isEditable && e.name !== 'isMultiDimension');
    setFormItems(editFields);

    const priceStdProfile = filter(profileOptions, (e) => e?.isStandard && e?.type === 'price')?.[0];
    const costStdProfile = filter(profileOptions, (e) => e?.isStandard && e?.type === 'cost')?.[0];
    form.setFieldValue('profileId', priceStdProfile?.id);
    form.setFieldValue('costProfileId', costStdProfile?.id);
    // eslint-disable-next-line
  }, [
    accountId,
    allAccountsQuery,
    allContractsQuery,
    allOppsQuery,
    allUsersQuery,
    quoteEntityDefQuery,
    selectOptionsQuery,
    allCurrenciesQuery,
    allTagsQuery,
    allCurrencyIsoCodesQuery,
    allKvTagsQuery,
    editedData
  ]);

  const handleSubmit = async () => {
    await form.validateFields();
    const values = form.getFieldsValue();
    const kvTags = mapKvTags(allKvTagsQuery?.data?.content, values?.kvTags);
    let payload = {
      status: editedData?.status,
      ...updatedInformation,
      ...values,
      quoteId: editedData?.parentId,
      quoteName: editedData?.parentName,
      tags: mapFormTags(allTagsQuery?.data, values?.tags),
      kvTags,
      productConfigurationId: bagData?.configuration.id
    };
    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });

    if (payload?.accountId) {
      payload.accountName = find(allAccountsQuery?.data?.data, (ea) => ea?.id === payload?.accountId)?.name ?? '';
    }
    if (payload?.opportunityId) {
      payload.opportunityName = find(allOppsQuery?.data?.data, (ea) => ea?.id === payload?.opportunityId)?.name ?? '';
    }
    if (payload?.quoteId) {
      payload.quoteName = find(allQuotesQuery?.data, (ea) => ea?.id === payload?.quoteId)?.name ?? '';
    }
    if (payload?.contractId) {
      payload.contractName = find(allContractsQuery?.data?.data, (ea) => ea?.id === payload?.contractId)?.name ?? '';
    }
    if (payload?.profileId) {
      payload.profileName = find(allProfilesQuery?.data, (ea) => ea?.id === payload?.profileId)?.name ?? '';
    }
    if (payload?.costProfileId) {
      payload.costProfileName = find(allProfilesQuery?.data, (ea) => ea?.id === payload?.costProfileId)?.name ?? '';
    }
    // console.log({ payload });
    const response: any = await upsertQuote(payload);
    // console.log('response:: ', response);

    dispatchResponseMessage({ response, entity: LabelNames.offer_quote, name: payload.name });
    handleSaveQuote(response.data.id);
    if (editedData?.status === STATUS_FINALIZED) {
      actions.finalize(response.data);
    }
  };

  const handleSaveQuote = async (quoteId: string) => {
    if (bagData) {
      //console.log(bagData);
      await updateBag(bagData.configuration, bagData.lineItems, editedData?.status);
      setBagData?.(undefined);
      onClose();
      goQuoteDetail(quoteId);
    } else {
      throw new Error('No bag data to save quote');
    }
  };

  const handleCancel = () => {};

  return (
    <>
      <Modal
        width={1250}
        open={open}
        title={generateModalTitle([LabelNames.offer_quote, 'Creation'])}
        onCancel={onClose}
        footer={null}
      >
        {(upsertingQuote || addingToBag) && <Loading />}
        <div
          style={{
            height: `calc(100vh - 190px - 32px - 46px)`
          }}
        >
          <Form form={form} fields={formItems} onFinish={handleSubmit} onCancel={handleCancel} />
        </div>
      </Modal>
    </>
  );
};

export default BagActionFormModal;
