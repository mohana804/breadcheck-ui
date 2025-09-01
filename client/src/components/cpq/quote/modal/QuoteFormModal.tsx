import React, { useEffect, useState } from 'react';

import { Form as AntForm, Button, Steps } from 'antd';
import dayjs from 'dayjs';
import { each, filter, find, flatMap, has, includes, indexOf, isEmpty, map } from 'lodash';
import { usePathname, useRouter } from 'next/navigation';

import Bag from '@/components/bag/Bag';
import QuoteContractCatalogTable from '@/components/catalog/view/QuoteContractCatalogTable';
import Form from '@/components/common/form/Form';
import Loading from '@/components/common/loading/Loading';
import { getQuoteMetadata } from '@/components/common/metadata/pricing/quote.metadata';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import { LabelNames } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QuoteRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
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
import { useGetAllRbacObjectsQuery, useGetRbacObjectByIdQuery } from '@/redux/actions/rbacAPI';
import { crm_types } from '@/types/api';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';
import { MDQStep, QuoteStep } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { IPriceListItem, IProduct } from '@/types/setup';
import { getUtcTimestampInMS } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';
import { mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

import { STATUS_DRAFT, STATUS_SAVED } from '../helper';
import MDQSteps from '../steps/multiDimension/MDQSteps';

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

const QuoteFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, refreshOpps, onClose, onRefetchData } = props;
  const { bagData, addingToBag, refetchInitialBag, setBagData, setQuote, resetCatalogState, deleteBagItems } =
    useCatalog();
  const { updateBag } = useBagActions();
  const { goDetailPage: goQuoteDetail, actions } = useGetContractAndQuoteActions('quote');
  const pathname = usePathname();
  const router = useRouter();
  const [form] = AntForm.useForm<any>();
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const accountId = AntForm.useWatch('accountId', form);
  const isMultiDimension = AntForm.useWatch('isMultiDimension', form);

  const [updatedInformation, setUpdatedInformation] = useState<any>();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [stepType, setStepType] = useState<QuoteStep | MDQStep>(QuoteStep.INFORMATION);
  const [allSteps, setAllSteps] = useState<(QuoteStep | MDQStep)[]>([
    QuoteStep.INFORMATION,
    MDQStep.PriceRecipe,
    QuoteStep.CATALOG,
    QuoteStep.BAG
  ]);
  const [current, setCurrent] = useState(0);
  const [openConfirmChanges, setOpenConfirmChanges] = useState(false);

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
  const recordTypeOptionsQuery = useGetAllSetupObjectsQuery({ pathName: 'recordtypes/scope/Quote' });
  //contract team by id
  const customerTeamByIdQuery = useGetRbacObjectByIdQuery(
    { id: getLocalStorage('uuid'), pathName: ApiPathNames.Rbac.user },
    { skip: !getLocalStorage('uuid') }
  );

  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allCurrencyIsoCodesQuery = useGetAllMetabenchObjectsQuery({
    pathName: ApiPathNames.Metabench.currency_all
  });
  // eslint-disable-next-line no-unused-vars
  const objectSettingsQuery = useGetMetabenchApiQuery(
    {
      pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=quote`
    },
    { skip: isEmpty(user?.roles) }
  );

  const [upsertQuote, { isLoading: upsertingQuote }] = useUpsertQuoteMutation();

  useEffect(() => {
    if (refreshOpps) {
      allOppsQuery?.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mode == Mode.Create) {
      setAllSteps([QuoteStep.INFORMATION, QuoteStep.CATALOG, QuoteStep.BAG]);
      form.setFieldsValue({
        status: 'draft',
        paymentTerm: '30Days'
      });
    } else if (mode === Mode.Edit) {
      setAllSteps([
        QuoteStep.INFORMATION,
        ...(editedData?.isMultiDimension ? [MDQStep.Dimension] : []),
        MDQStep.PriceRecipe,
        QuoteStep.CATALOG,
        QuoteStep.BAG
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, mode]);

  const handleSetFieldsValue = (data: any) => {
    const startDate = data?.startDate ? data?.startDate : getUtcTimestampInMS(0);
    const endDate = data?.endDate ? data?.endDate : getUtcTimestampInMS(1, startDate);
    const expirationDate = data?.expirationDate ? data?.expirationDate : getUtcTimestampInMS(1, startDate);
    // console.log({ startDate, endDate, expirationDate });

    form.setFieldsValue({
      ...data,
      startDate: dayjs(startDate),
      endDate: dayjs(endDate),
      expirationDate: dayjs(expirationDate),
      status: data?.status || 'draft',
      tags: map(data?.tags, (tag) => tag.id),
      kvTags: mapToFormKvTags(editedData?.kvTags),
      profileId: data?.profileId || null,
      costProfileId: data?.costProfileId || null
    });
  };

  useEffect(() => {
    if (editedData?.id && mode === Mode.Edit) setQuote(editedData);
    if (mode === Mode.Create) {
      const startDate = getUtcTimestampInMS(0);
      const endDate = getUtcTimestampInMS(1, startDate);
      form.setFieldsValue({
        startDate: dayjs(startDate),
        endDate: dayjs(endDate),
        expirationDate: dayjs(endDate),
        expirationDays: 365
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, editedData]);

  useEffect(() => {
    if (stepType === QuoteStep.INFORMATION && updatedInformation) {
      handleSetFieldsValue(updatedInformation);
    }
    // eslint-disable-next-line
  }, [editedData, form, stepType]);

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
      valuesOptions,
      mode,
      customerTeamOptions: customerTeamByIdQuery.data?.associatedCustomerTeamDetails,
      recordTypeOptions: recordTypeOptionsQuery?.data
    });
    editFields = filter(metadata, (e: IMetadata) => e.isEditable).map((field) =>
      field.name === 'accountId' && mode === Mode.Edit && !isEmpty(editedData?.accountId)
        ? { ...field, isDisabled: true }
        : field
    );
    setFormItems(editFields);
    //console.log({ editFields });

    if (mode === Mode.Create) {
      const priceStdProfile = filter(profileOptions, (e) => e?.isStandard && e?.type === 'price')?.[0];
      const costStdProfile = filter(profileOptions, (e) => e?.isStandard && e?.type === 'cost')?.[0];
      form.setFieldValue('profileId', priceStdProfile?.id);
      form.setFieldValue('costProfileId', costStdProfile?.id);
    }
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
    editedData,
    mode,
    customerTeamByIdQuery,
    recordTypeOptionsQuery
  ]);

  const handleSubmit = async (config?: { goToBag?: boolean; finalize?: boolean }, selectStep?: boolean) => {
    await form.validateFields();
    const values = form.getFieldsValue();
    const kvTags = mapKvTags(allKvTagsQuery?.data?.content, values?.kvTags);
    let payload = {
      status: mode === Mode.Create ? STATUS_DRAFT : STATUS_SAVED,
      ...editedData,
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

    const isSuccess = dispatchResponseMessage({ response, entity: LabelNames.offer_quote, name: payload.name });
    if (isSuccess) {
      // refetch();
      // refetchProducts();
      setUpdatedInformation(response.data);
      onRefetchData?.();
      if (!pathname?.includes(RouteNames.Cpq.quote)) {
        if (editedData.status === STATUS_SAVED) {
          handleSaveQuote();
        } else {
          actions.finalize(response.data);
        }
        setBagData?.(undefined);
        goQuoteDetail(response.data.id);
      } else {
        // if (response.data?.status === 'finalized') {
        //   postPricingEngineApi({
        //     pathName: 'finalizeQuote',
        //     payload: { parentConfigurationId: bagData?.configuration?.id, status: 'Contracted' }
        //   });
        // }

        if (mode == Mode.Create) setQuote(response.data);

        if (config?.goToBag) {
          setStepType(QuoteStep.BAG);
          setCurrent(indexOf(allSteps, QuoteStep.BAG));
          return;
        }

        if (config?.finalize) {
          actions.finalize(response.data);
          router.push(`${RouteNames.Cpq.quote}/${response.data.id}`);
          handleCancel();
          return;
        }

        if (values.isMultiDimension) {
          const allStepsNew = [
            QuoteStep.INFORMATION,
            MDQStep.Dimension,
            MDQStep.PriceRecipe,
            QuoteStep.CATALOG,
            QuoteStep.BAG
          ];
          setAllSteps(allStepsNew);
          if (!selectStep) {
            setStepType(MDQStep.Dimension);
            setCurrent(indexOf(allStepsNew, MDQStep.Dimension));
          }
        } else {
          const allStepsNew = [QuoteStep.INFORMATION, MDQStep.PriceRecipe, QuoteStep.CATALOG, QuoteStep.BAG];
          setAllSteps(allStepsNew);
          if (!selectStep) {
            setStepType(MDQStep.PriceRecipe);
            setCurrent(indexOf(allStepsNew, MDQStep.PriceRecipe));
          }
        }
      }
    }
  };

  const handleSaveQuote = async (selectStep?: boolean) => {
    if (bagData) {
      //console.log(bagData);
      await updateBag(bagData.configuration, bagData.lineItems, STATUS_SAVED);

      const response: any = await upsertQuote({
        ...updatedInformation,
        status: mode === Mode.Create ? STATUS_DRAFT : STATUS_SAVED,
        productConfigurationId: bagData?.configuration?.id
      });
      const isSuccess = dispatchResponseMessage({
        response,
        entity: 'Quote',
        name: updatedInformation?.name
      });
      if (isSuccess) {
        handleCancel(selectStep);
        onRefetchData?.();
      }
    } else {
      throw new Error('No bag data to save quote');
    }
  };

  const handleCancel = (selectStep?: boolean) => {
    // set productConfigurationId
    if (mode == Mode.Create && !!bagData?.configuration.quoteId) {
      if (updatedInformation?.productConfigurationId !== bagData?.configuration.id) {
        upsertQuote({
          ...updatedInformation,
          // status: STATUS_SAVED,
          productConfigurationId: bagData?.configuration?.id
        });
      }
    }
    if (stepType !== QuoteStep.INFORMATION) {
      onRefetchData?.();
      if (!selectStep) {
        setStepType(QuoteStep.INFORMATION);
        setCurrent(0);
      }
    }
    if (!selectStep) {
      if (updatedInformation) setUpdatedInformation(undefined);
      onClose();
      setCurrent(0);
      setStepType(QuoteStep.INFORMATION);
      form.resetFields();
      if (pathname === RouteNames.Cpq.quote) resetCatalogState();
    }
  };

  const handleBackStep = () => {
    setStepType((currStep) => {
      if (currStep === QuoteStep.CATALOG) {
        handleSetFieldsValue(updatedInformation);
        setCurrent(indexOf(allSteps, MDQStep.PriceRecipe));
        return MDQStep.PriceRecipe;
      } else if (currStep === QuoteStep.BAG) {
        setCurrent(indexOf(allSteps, QuoteStep.CATALOG));
        return QuoteStep.CATALOG;
      } else if (currStep === MDQStep.Dimension) {
        setCurrent(indexOf(allSteps, QuoteStep.INFORMATION));
        return QuoteStep.INFORMATION;
      } else if (currStep === MDQStep.PriceRecipe) {
        const finalStep = updatedInformation.isMultiDimension ? MDQStep.Dimension : QuoteStep.INFORMATION;
        setCurrent(indexOf(allSteps, finalStep));
        return finalStep;
      } else {
        setCurrent(indexOf(allSteps, QuoteStep.INFORMATION));
        return QuoteStep.INFORMATION;
      }
    });
  };
  const handleNextStep = () => {
    if (stepType === QuoteStep.INFORMATION) {
      // console.log('Submit');
      // handleSubmit();
      handleCheckisMultiDimensionChanged();
    } else if (stepType === MDQStep.Dimension) {
      setStepType(MDQStep.PriceRecipe);
      setCurrent(indexOf(allSteps, MDQStep.PriceRecipe));
    } else if (stepType === MDQStep.PriceRecipe) {
      setStepType(QuoteStep.CATALOG);
      setCurrent(indexOf(allSteps, QuoteStep.CATALOG));
    } else if (stepType === QuoteStep.CATALOG) {
      // handleSaveQuote();
      handleCancel();
    } else if (stepType === QuoteStep.BAG) {
      handleSaveQuote();
    }
  };

  const handleSaveAndGoToBag = () => {
    if (stepType == QuoteStep.INFORMATION) handleSubmit({ goToBag: true });
    else if (stepType == QuoteStep.CATALOG) {
      setStepType(QuoteStep.BAG);
      setCurrent(indexOf(allSteps, QuoteStep.BAG));
    }
  };

  const handleFinalize = () => {
    handleSubmit({ finalize: true });
  };

  const handleInformationChange = (changedVal: any) => {
    if (has(changedVal, 'accountId')) {
      form.setFieldValue('opportunityId', null);
    }
  };

  const mapNextButtonName: Record<string, string> = {
    [QuoteStep.INFORMATION]: 'Next',
    [QuoteStep.CATALOG]: 'Save & Finish',
    [QuoteStep.BAG]: 'Save'
  };

  useEffect(() => {
    setStepType(allSteps[current]);
  }, [current, allSteps]);

  const onChange = async (value: number) => {
    switch (allSteps[current]) {
      case QuoteStep.INFORMATION:
        await handleSubmit({ goToBag: false }, true);
        break;
      case QuoteStep.CATALOG:
      case QuoteStep.BAG:
        // await handleSaveQuote(true);
        break;
    }

    const multiDimensionSteps = [
      QuoteStep.INFORMATION,
      MDQStep.Dimension,
      MDQStep.PriceRecipe,
      QuoteStep.CATALOG,
      QuoteStep.BAG
    ];
    const notMultiDimensionSteps = [QuoteStep.INFORMATION, MDQStep.PriceRecipe, QuoteStep.CATALOG, QuoteStep.BAG];
    const currentStep = allSteps[value];

    if (isMultiDimension == null) {
      setCurrent(indexOf(allSteps, currentStep));
    } else if (isMultiDimension) {
      setCurrent(indexOf(multiDimensionSteps, currentStep));
    } else {
      setCurrent(indexOf(notMultiDimensionSteps, currentStep));
    }
  };

  const handleCheckisMultiDimensionChanged = async () => {
    await form.validateFields();
    const isMultiDimension = form.getFieldValue('isMultiDimension');

    const isHadBagItems =
      (!isEmpty(bagData?.lineItems) && isMultiDimension) || (!isEmpty(bagData?.tlLineItems) && !isMultiDimension);

    if (editedData && editedData.isMultiDimension !== isMultiDimension && isHadBagItems) {
      setOpenConfirmChanges(true);
    } else {
      handleSubmit();
    }
  };

  const handleConfirmSave = async () => {
    const tlLineItems = flatMap(bagData?.tlLineItems, (sites) => flatMap(sites, (items) => items));

    await deleteBagItems([...tlLineItems, ...(bagData?.lineItems || [])]);
    handleSubmit();
  };

  const maxHeight = `calc(100vh - 190px - 32px - ${includes([MDQStep.Dimension, MDQStep.PriceRecipe], stepType) ? 0 : 46}px)`;

  return (
    <>
      <ModalConfirm
        entity="Quote"
        type="Save"
        name={editedData?.name}
        open={openConfirmChanges}
        onCancel={() => setOpenConfirmChanges(false)}
        onConfirm={handleConfirmSave}
        message={
          <>
            Are you sure to Change <b>{editedData?.name}</b> to {isMultiDimension ? 'Dimension' : 'Non-Dimension'}? This
            action will <b>delete all</b> existing line items in the Bag!
          </>
        }
      />

      <Modal
        maskClosable={false}
        width={stepType == QuoteStep.INFORMATION ? 1250 : '90%'}
        open={open}
        title={generateModalTitle([LabelNames.offer_quote, mode === Mode.Create ? 'Creation' : `${editedData?.name}`])}
        onCancel={() => handleCancel()}
        footer={null}
      >
        {(upsertingQuote || addingToBag) && <Loading />}
        <Steps
          size="small"
          items={allSteps.map((title) => ({ title }))}
          className="px-[20%] mb-3"
          current={current}
          onChange={onChange}
        />
        {stepType == QuoteStep.INFORMATION && (
          <div style={{ maxHeight: maxHeight, overflow: 'auto' }}>
            <Form
              form={form}
              fields={formItems}
              hideBtns
              objectSettings={
                find(objectSettingsQuery.data, (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'quote')
                  ?.createFields
              }
              onValuesChange={handleInformationChange}
            />
          </div>
        )}

        {includes([MDQStep.Dimension, MDQStep.PriceRecipe, QuoteStep.CATALOG, QuoteStep.BAG], stepType) && (
          <div style={{ height: maxHeight }}>
            {includes([MDQStep.Dimension, MDQStep.PriceRecipe], stepType) &&
              updatedInformation?.productConfigurationId && (
                <MDQSteps
                  quote={updatedInformation}
                  onCancel={handleCancel}
                  onNextStep={handleNextStep}
                  onBackStep={handleBackStep}
                  currentStep={stepType}
                />
              )}
            {stepType == QuoteStep.CATALOG && (
              <QuoteContractCatalogTable
                quote={updatedInformation}
                onGotoBag={() => {
                  setStepType(QuoteStep.BAG);
                  setCurrent(indexOf(allSteps, QuoteStep.BAG));
                }}
              />
            )}
            {stepType == QuoteStep.BAG && (
              <Bag
                quote={updatedInformation}
                entity={QuoteRenderType.Quote}
                fromQuote
                onCleanBagSuccess={() => {
                  handleBackStep();
                  refetchInitialBag();
                }}
              />
            )}
          </div>
        )}

        {/* MDQStep.Dimension and MDQStep.PriceRecipe already have step buttons -> hide these buttons */}
        {!includes([MDQStep.Dimension, MDQStep.PriceRecipe], stepType) && (
          <div className="mt-2">
            <StepButtons
              onCancel={() => handleCancel()}
              onNext={handleNextStep}
              onBack={stepType !== QuoteStep.INFORMATION ? handleBackStep : undefined}
              nextText={mapNextButtonName[stepType]}
              loading={upsertingQuote}
              buttons={[
                ...(stepType == QuoteStep.BAG
                  ? [
                      <Button key={'Finalize'} onClick={handleFinalize} loading={upsertingQuote}>
                        Finalize
                      </Button>
                    ]
                  : [
                      <Button key={'Save-&-Go-to-bag'} onClick={handleSaveAndGoToBag} loading={upsertingQuote}>
                        Save & Go to Bag
                      </Button>
                    ])
              ]}
            />
          </div>
        )}
      </Modal>
    </>
  );
};

export default QuoteFormModal;
