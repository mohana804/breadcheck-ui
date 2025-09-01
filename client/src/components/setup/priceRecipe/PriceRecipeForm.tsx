import React, { useState } from 'react';

import {
  AppstoreOutlined,
  CommentOutlined,
  ControlOutlined,
  FileTextOutlined,
  NodeIndexOutlined
} from '@ant-design/icons';
import { Flex, Form, theme } from 'antd';
import dayjs from 'dayjs';
import { each, filter, find, findIndex, groupBy, has, includes, isEmpty, map, omit, some, startCase } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import DynamicForm from '@/components/common/form/DynamicForm';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getPriceRecipeMetadata, getRangeMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import StatusBar from '@/components/common/StatusBar';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllContractsQuery,
  useGetAllCrmObjectsQuery,
  useGetAllQuotesQuery,
  useGetAllTagsQuery,
  useGetCpqObjectQuery,
  useGetPricingFieldsByObjectQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useGetTimeLocationQuoteAssociationByQuoteIdQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IPriceProfile, IPriceRecipeRange, IPriceRecipeRebate, IPriceRecipeVoucher } from '@/types/setup';
import { mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

import BuySection from './BuySection';
import { defaultRecipeValue, emptyGroup } from './constants';
import CriteriaRenderer from './CriteriaRenderer';
import DimensionSection from './DimensionSection';
import FormulaExpressions, { IFormulaExpression } from './formula/FormulaExpressions';
import GetSection from './GetSection';
import { buySectionToString, conditionToString, expressionToCondition, stringToCondition } from './helper';
import PreviewConditions from './PreviewConditions';

type Props = {
  mode?: Mode;
  open: boolean;
  quoteId?: string;
  editedData?: any;
  fromTransaction?: boolean;
  onClose: () => any;
  onRefetch?: () => any;
};

const PriceRecipeModalForm: React.FC<Props> = (props) => {
  const { mode, open, quoteId, editedData, fromTransaction = false, onClose, onRefetch } = props;
  const { token } = theme.useToken();
  const [recipeForm] = Form.useForm();
  const [rangeDynamicForm] = Form.useForm();

  // STATES
  const scope = Form.useWatch('scope', recipeForm);
  const category = Form.useWatch('category', recipeForm);
  // const appliesOn = Form.useWatch('appliesOn', recipeForm);
  const priceType = Form.useWatch('priceType', recipeForm);
  const customDate = Form.useWatch('customDate', recipeForm);
  const dimensions = Form.useWatch('dimensions', recipeForm);
  const rebateType = Form.useWatch('rebateType', recipeForm);
  const scopeValue = Form.useWatch('scopeValue', recipeForm);
  const profileType = Form.useWatch('profileType', recipeForm);
  const calculatedOn = Form.useWatch('calculatedOn', recipeForm);
  const dimensionObject = Form.useWatch('dimensionObject', recipeForm);
  const applicationType = Form.useWatch('applicationType', recipeForm);
  // const pricingCondition = Form.useWatch('pricingCondition', recipeForm);

  const [activeSection, setActiveSection] = React.useState<string>('general');
  const [recipeMetadata, setRecipeMetadata] = React.useState<IMetadata[]>([]); // eslint-disable-line
  const [isFetchingData, setIsFetchingData] = React.useState<boolean>(false);

  // for fields
  const [adjustmentFields, setAdjustmentFields] = useState<any[]>([]);
  const [generalFields, setGeneralFields] = useState<any[]>([]);
  const [rangeDimFields, setRangeDimFields] = useState<any[]>([]);
  const [adjVoucherFields, setAdjVoucherFields] = useState<any[]>([]); // eslint-disable-line
  const [dealMaxCategoryFields, setDealMaxCategoryFields] = useState<any[]>([]);
  const [contractAndCommentsFields, setContractAndCommentsFields] = useState<any[]>([]);
  const [additionalInfoFields, setAdditionalInfoFields] = useState<any[]>([]);

  // QUERIES
  const allTagsQuery = useGetAllTagsQuery({});
  const allPLIsQuery = useGetSetupObjectQuery({ pathName: `${ApiPathNames.Setup.priceListItem}?isActive=true` });
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allQuotesQuery = useGetAllQuotesQuery({ page: 0, size: 999 });
  const quoteByIdQuery = useGetCpqObjectQuery({ pathName: `${ApiPathNames.Cpq.quote}/${quoteId}` }, { skip: !quoteId });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allProfilesQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.priceProfile}?isActive=true` },
    { refetchOnMountOrArgChange: fromTransaction }
  );
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTimeLocationQuoteAssocsQuery = useGetTimeLocationQuoteAssociationByQuoteIdQuery(quoteId || scope, {
    skip: quoteId === null || quoteId === undefined || scope !== 'quote'
  });

  const recipeByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.priceRecipe}/${editedData?.id}` },
    { skip: !editedData, refetchOnMountOrArgChange: true }
  );
  const { data: quoteFields } = useGetPricingFieldsByObjectQuery('Quote');
  const { data: lineItemFields } = useGetPricingFieldsByObjectQuery('LineItem');
  const [postSetupObject, { isLoading: postingSetupObject }] = useUpsertSetupObjectMutation();

  // EFFECTS
  // Pre-fill form values
  React.useEffect(() => {
    const recipeData = recipeByIdQuery.data;
    const updatedValues = recipeData
      ? {
          ...recipeData,
          pricingCondition: stringToCondition(recipeData.pricingCondition),
          appliesOn: stringToCondition(recipeData.appliedOn),
          calculatedOnCondition: recipeData.formulaAction
            ? stringToCondition(recipeData.formulaAction?.calculatedOnCondition)
            : [emptyGroup()],
          isActive: !!editedData?.isActive || true,
          tags: map(editedData?.tags, (e) => e?.name),
          kvTags: mapToFormKvTags(editedData?.kvTags),
          buySection: isEmpty(recipeData.buyXGetY?.buySection.rootConditions)
            ? [{}]
            : map(recipeData.buyXGetY?.buySection?.rootConditions, (section) => ({
                combination: recipeData.buyXGetY?.buySection?.operator,
                conditions: map(section.conditions, (cond) => ({
                  ...cond,
                  ...expressionToCondition(cond.expression),
                  combination: section.operator
                }))
              })),
          getSection: recipeData.buyXGetY?.getSection?.adjustments || [{}],
          ...recipeData?.range,
          ranges: recipeData?.range?.recipeRangeTierDTOs,
          priceListItemId: recipeData.formulaAction?.priceListItemId
        }
      : defaultRecipeValue;

    const dimensions =
      updatedValues.priceType === 'one_off'
        ? map(groupBy(updatedValues.dimensions, 'dimensionId'), (data, dimensionId) => ({
            dimensionId,
            dimensionName: data[0].dimensionName,
            isActive: true,
            locations: data.map((item) => item.location)
          }))
        : updatedValues.dimensions;

    const rebateValues = {
      ...updatedValues.rebate,
      rebateCode: updatedValues.rebate?.code,
      validityDate: updatedValues.rebate?.validityDate ? dayjs(updatedValues?.rebate?.validityDate) : null
    };
    const voucherValues = {
      ...updatedValues.voucher,
      voucherApplication: updatedValues.voucher?.application,
      voucherCode: updatedValues.voucher?.code,
      validityDate: updatedValues.voucher?.validityDate ? dayjs(updatedValues?.voucher?.validityDate) : null
    };

    setRecipeFormValues({
      ...updatedValues,
      ...rebateValues,
      ...voucherValues,
      dimensions,
      scopeValue: quoteId ?? updatedValues.scopeValue
    });
    rangeDynamicForm.setFieldsValue(updatedValues);

    // setRecipeFormValues
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, recipeByIdQuery]);

  // Get recipe metadata
  React.useEffect(() => {
    const dataFetching =
      allQuotesQuery.isFetching ||
      allProfilesQuery.isFetching ||
      recipeByIdQuery.isFetching ||
      allAccountsQuery.isFetching ||
      allContractsQuery.isFetching ||
      selectOptionsQuery.isFetching;
    setIsFetchingData(dataFetching);
    // console.log({ dataFetching });
    if (dataFetching) return;

    const calculatedOnOptions: { id: string; name: string }[] = [];
    const stdProfile: IPriceProfile = find(allProfilesQuery?.data, (e) => e.type === profileType && e.isStandard);
    if (stdProfile) {
      const pricingM =
        stdProfile.type === 'cost'
          ? SelectionNames.Setup.PriceRecipe.price_method.cost_recipe
          : SelectionNames.Setup.PriceRecipe.price_method.price_recipe;

      each(stdProfile.steps, (step) => {
        const { pricePoint, priceProfileMethods = [], pricingMethod } = step;

        const hasMatchingMethod = some(priceProfileMethods, (method) => {
          return (
            method.pricingMethod === pricingM ||
            (method.actions && some(method.actions, (action) => action?.pricingMethod === pricingM))
          );
        });

        const isApplicable = (isEmpty(priceProfileMethods) && pricingMethod === pricingM) || hasMatchingMethod;
        if (isApplicable) calculatedOnOptions.push({ id: pricePoint, name: pricePoint });
      });
    }

    const stepAtIndex = find(stdProfile?.steps, (e) => calculatedOn === e.pricePoint);
    const calculatedPriceOption = { id: 'calculatedPrice', name: 'Calculated Price' };
    const applicationOnOptions = stepAtIndex
      ? [{ id: stepAtIndex.pricePoint, name: stepAtIndex.pricePoint }, calculatedPriceOption]
      : [calculatedPriceOption];

    const priceTypeOptions = filter(
      selectOptionsQuery.data?.[SelectionNames.Setup.PriceRecipe.category_type],
      (item: any) => item?.selectId?.startsWith(category + '_')
    );
    const scopeValueOptionsMap: Record<string, { id: string; name: string }[]> = {
      contract: allContractsQuery.data?.data,
      account: allAccountsQuery.data?.data,
      quote: allQuotesQuery.data
    };
    const dimensionFieldOptions = map(dimensionObject == 'Quote' ? quoteFields : lineItemFields, (f) => ({
      id: f,
      name: startCase(f)
    }));
    const kvTagOptions = allKvTagsQuery?.data?.content;
    const valuesOptions: any = {};
    each(kvTagOptions, (option) => {
      valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
    });

    let hasMatchingRecipe = false;
    if (profileType === 'price' && category && priceType && stdProfile) {
      for (let i = 0; i < stdProfile.steps.length; i++) {
        const e = stdProfile.steps[i];
        const pricePoints = filter(
          e?.priceProfileRecipes,
          (p) => p?.priceSetting === category && p?.priceType === priceType
        );

        if (!isEmpty(pricePoints)) {
          recipeForm.setFieldValue('calculatedOn', e.pricePoint);
          hasMatchingRecipe = true;
          break;
        }
      }
    }

    const metadata = getPriceRecipeMetadata({
      tagOptions: allTagsQuery.data,
      selectionMap: selectOptionsQuery.data,
      priceTypeOptions,
      scopeValueOptions: scopeValueOptionsMap[scope || ''] || [],
      tiDimensionOptions: allTimeLocationQuoteAssocsQuery.data,
      category,
      calculatedOnOptions,
      applicationOnOptions,
      dimensionFieldOptions,
      currentSourceDimensions: dimensions,
      kvTagOptions,
      valuesOptions,
      priceListItems: allPLIsQuery.data,
      currentProfileType: profileType,
      currentScope: scope,
      fromTransaction,
      isPriceRecipe: true
    })
      .filter((e) => e.isEditable)
      .map((f) => ({
        ...f,
        isDisabled: (!!quoteId && f.name == 'scopeValue') || (hasMatchingRecipe && f.name == 'calculatedOn')
      }));

    setRecipeMetadata(metadata);    
    setGeneralFields(getGeneralFieldsMemo(metadata));
    setAdjustmentFields(getAdjustmentsFieldsMemo(metadata));
    setDealMaxCategoryFields(getDealMaxCategoryFieldsMemo(metadata));
    setRangeDimFields(getRangeDimsFieldsMemo(metadata));
    setAdjVoucherFields(getAdjVoucherFieldsMemo(metadata));
    setContractAndCommentsFields(getContractAndCommentsFieldsMemo(metadata));
    setAdditionalInfoFields(getAdditionalInfoFieldsMemo(metadata));
  }, [
    scope,
    quoteId,
    priceType,
    // recipeForm,
    quoteFields,
    profileType,
    category,
    allTagsQuery,
    allQuotesQuery,
    calculatedOn,
    lineItemFields,
    allKvTagsQuery,
    dimensionObject,
    fromTransaction,
    dimensions,
    allPLIsQuery,
    recipeByIdQuery,
    allAccountsQuery,
    allProfilesQuery,
    allContractsQuery,
    selectOptionsQuery,
    allTimeLocationQuoteAssocsQuery
  ]);

  // METHODS
  const handleCloseModal = () => {
    onClose();
    recipeForm.resetFields();
    rangeDynamicForm.resetFields();
  };

  const handleScroll = () => {
    const container = document.querySelector('.section-wrapper') as HTMLElement;
    if (container) {
      // eslint-disable-next-line no-undef
      const sectionElements = document.querySelectorAll('.section') as NodeListOf<HTMLElement>;
      const scrollPosition = container.scrollTop;
      if (scrollPosition === 0) {
        setActiveSection('general');
        return;
      }
      if (
        scrollPosition + container.offsetHeight === container.scrollHeight ||
        scrollPosition + container.offsetHeight === container.scrollHeight - 1
      ) {
        setActiveSection('others');
        return;
      }
      sectionElements.forEach((section) => {
        const top = section.offsetTop - container.offsetTop - 30;
        const id = section.getAttribute('id');
        if (id) {
          if (scrollPosition >= top && scrollPosition < top + section.offsetHeight) {
            setActiveSection(id);
          } else if (scrollPosition + container.offsetHeight >= section.offsetTop + section.offsetHeight) {
            setActiveSection(id);
          }
        }
      });
    }
  };

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    const container = document.querySelector('.section-wrapper') as HTMLElement;
    container.removeEventListener('scroll', handleScroll);
    if (section && container) {
      const offsetTop = section.offsetTop - container.offsetTop;
      container.scrollTo({ behavior: 'smooth', top: offsetTop });
      setTimeout(() => {
        container.addEventListener('scroll', handleScroll);
      }, 1000);
    }
  };

  const setRecipeFormValues = (value: Record<string, any>) => {
    const currentVals = recipeForm.getFieldsValue();
    recipeForm.setFieldsValue({ ...currentVals, ...value });
  };

  const handleValuesChange = (changedValues: any) => {
    if (has(changedValues, 'scope')) {
      if (quoteByIdQuery.data && quoteId) {
        setRecipeFormValues({
          scopeValue: quoteByIdQuery.data[changedValues.scope == 'quote' ? 'id' : `${changedValues.scope}Id`]
        });
      }
    }
    if (has(changedValues, 'category')) {
      setRecipeFormValues({ calculatedOn: null });
    }
    if (has(changedValues, 'profileType')) {
      setRecipeFormValues({ category: null, calculatedOn: null });
    }
    if (has(changedValues, 'priceType') && changedValues.type === 'buy_x_get_y') {
      setRecipeFormValues({ buySection: [{ conditions: [{}] }] });
    }

    if (has(changedValues, 'buySection')) {
      const isOneFieldChange = filter(changedValues.buySection, (sec) => !!sec).length == 1;
      let sectionIdx = findIndex(changedValues.buySection, (sec) => !!sec);
      let condIdx = findIndex(changedValues.buySection[sectionIdx].conditions, (cond) => !!cond);
      if (has(changedValues.buySection[sectionIdx].conditions[condIdx], 'field') && isOneFieldChange) {
        recipeForm.setFieldValue(['buySection', sectionIdx, 'conditions', condIdx, 'value'], null);
      }
    }
    if (has(changedValues, 'customDate')) {
      setRecipeFormValues({ days: 0, relativeDate: null, validityDate: 0 });
    }
  };

  // const onAddCriteria = () => {
  //   if (isEmpty(pricingCondition)) {
  //     recipeForm.setFieldsValue({ pricingCondition: [emptyCondition()] });
  //   } else {
  //     recipeForm.setFieldsValue({ appliesOn: [emptyCondition()] });
  //   }
  // };

  const onSubmit = async () => {
    await recipeForm.validateFields();
    await rangeDynamicForm.validateFields();

    const recipeFormVals = recipeForm.getFieldsValue();
    let { appliesOn, dimensions, pricingCondition, buySection, calculatedOnCondition } = recipeFormVals;

    appliesOn = conditionToString(appliesOn);
    pricingCondition = conditionToString(pricingCondition);
    calculatedOnCondition = conditionToString(calculatedOnCondition);

    let range: IPriceRecipeRange = {} as IPriceRecipeRange;
    if (category == 'range') {
      range = {
        ...recipeByIdQuery.data?.range,
        ...recipeFormVals.range,
        recipeRangeTierDTOs: map(rangeDynamicForm.getFieldValue('ranges'), (range) => {
          return {
            ...range,
            startTier: range.startTier,
            endTier: range.endTier,
            applicationValue: range.applicationValue
          };
        })
      };
    }

    let voucher: IPriceRecipeVoucher = {} as IPriceRecipeVoucher;
    if (category == 'deal_max' && priceType == 'voucher') {
      voucher.code = recipeFormVals.voucherCode;
      voucher.stackable = recipeFormVals.stackable;
      voucher.use = recipeFormVals.use;
      voucher.useType = recipeFormVals.useType;
    }
    let rebate: IPriceRecipeRebate = {} as IPriceRecipeRebate;
    if (category == 'deal_max' && priceType == 'rebate') {
      rebate.code = recipeFormVals.rebateCode;
      rebate.rebateType = recipeFormVals.rebateType;
    }

    const kvTags = mapKvTags(allKvTagsQuery.data?.content, recipeFormVals.kvTags);

    const isBuyXGetY = category == 'deal_max' && priceType == 'buy_x_get_y';
    const buyXGetY = {
      buySection: { operator: buySection?.[0]?.combination, rootConditions: buySectionToString(buySection) },
      getSection: { adjustments: recipeFormVals.getSection }
    };
    // console.log({buyXGetY});

    // flatten dimensions and their locations into _dimensions
    const _dimensions: any[] = [];
    if (!isEmpty(dimensions)) {
      if (priceType == 'one_off') {
        _dimensions.push(
          ...dimensions.flatMap((dim: any) =>
            (dim.locations || []).map((l: string) => ({
              dimensionId: dim.dimensionId,
              dimensionName: dim.dimensionName,
              type: dim.type,
              location: l.split(' - ').pop()
            }))
          )
        );
      } else {
        // eslint-disable-next-line no-unused-vars
        _dimensions.push(...dimensions.map((dim: any) => ({ ...omit(dim, 'selected'), location: null })));
      }
    }
    console.log({ _dimensions });

    // Formula expressions handle
    const formulaExpressions = map(
      recipeFormVals.formulaExpressions,
      (expression: IFormulaExpression, sequence: number) => ({ ...expression, sequence })
    );
    const formulaAction =
      category === 'formula'
        ? {
            ...recipeByIdQuery.data?.formulaAction,
            priceListItemId: recipeFormVals.priceListItemId,
            calculatedOnCondition
          }
        : undefined;
    // console.log({formulaExpressions});
    // console.log({formulaAction});

    let payload = {
      ...recipeByIdQuery.data,
      ...recipeFormVals,
      applicationType: isBuyXGetY
        ? buyXGetY?.getSection?.adjustments?.[0]?.applicationType
        : recipeFormVals.applicationType,
      appliedOn: appliesOn,
      range,
      kvTags,
      rebate,
      voucher,
      buyXGetY,
      dimensions: _dimensions,
      pricingCondition,
      formulaExpressions,
      formulaAction,
      tags: mapFormTags(allTagsQuery.data, recipeFormVals.tags)
    };
    // omit voucher and rebate fields from main object
    payload = omit(payload, [
      'application',
      'code',
      'customDate',
      'days',
      'rebateType',
      'relativeDate',
      'stackable',
      'use',
      'useType',
      'validityDate'
    ]);
    // console.log({ payload });

    const response: any = await postSetupObject({
      getAllPathName: ApiPathNames.Setup.priceRecipe,
      pathName: ApiPathNames.Setup.priceRecipe,
      payload
    });
    dispatchResponseMessage({ response, entity: 'Price Recipe', name: payload?.name });
    onRefetch?.();
    handleCloseModal();
  };

  // Fields for each sections
  const getFieldsByName = (metadata: IMetadata[], names: string[]) => {
    console.log({ names });
    return filter(metadata, (item) => includes(names, item.name) || names.some((n) => item.name.includes(n)));
  };

  const getGeneralFieldsMemo = React.useMemo(() => {
    const names = ['name', 'profileType'];
    if (profileType === 'price') names.push('scope', 'scopeValue');
    return (metadata: IMetadata[]) => getFieldsByName(metadata, names);
  }, [profileType]);

  const getRangeDimsFieldsMemo = React.useMemo(() => {
    const names = ['rangeDimensions', 'rangeDimensionType'];
    return (metadata: IMetadata[]) => getFieldsByName(metadata, names);
  }, []);

  const getAdjVoucherFieldsMemo = React.useMemo(() => {
    const names = [
      'category',
      'applicationValue',
      'pricingStrategy',
      'appliedTo',
      'calculatedOn',
      'voucherStartDate',
      'voucherEndDate',
      'voucherCode'
    ];
    return (metadata: IMetadata[]) => getFieldsByName(metadata, names);
  }, []);

  const getDealMaxCategoryFieldsMemo = React.useMemo(() => {
    const names = ['relativeDate', 'operator', 'days'];
    return (metadata: IMetadata[]) => getFieldsByName(metadata, names);
  }, []);

  const getContractAndCommentsFieldsMemo = React.useMemo(() => {
    const names = ['contractPricingTerms', 'otherComments'];
    return (metadata: IMetadata[]) => getFieldsByName(metadata, names);
  }, []);

  const getAdditionalInfoFieldsMemo = React.useMemo(() => {
    const names = ['displayName', 'isActive', 'tags', 'kvTags', 'description'];
    return (metadata: IMetadata[]) => getFieldsByName(metadata, names);
  }, []);

  const getAdjustmentsFieldsMemo = React.useMemo(() => {
    const names: string[] = ['category', 'calculatedOn'];

    if (category === 'formula') {
      names.push('priceListItemId');
    }

    if (category !== 'formula') names.push('priceType', 'applicationType', 'applicationValue');
    if (applicationType !== 'targetPrice' && category !== 'formula') names.push('pricingStrategy');

    if (category === 'deal_max') {
      if (priceType === 'voucher') {
        names.push(
          'voucherApplication',
          'voucherCode',
          'voucherStartDate',
          'use',
          'useType',
          'stackable',
          'customDate'
        );
      }

      if (priceType === 'rebate') names.push('rebateType', 'rebateCode', 'customDate');

      if ((priceType === 'voucher' || priceType === 'rebate') && !!customDate) names.push('validityDate');

      if (priceType === 'rebate' && rebateType === 'tiered_base') {
        names.push('rangeType', 'dimensionType', 'dimensionObject', 'dimensionField');
      }
    }

    if (category === 'range') {
      if (priceType === 'one_off') names.push('rangeType');

      names.push('dimensionType', 'dimensionObject', 'dimensionField');
    }

    // do not display appValue for below conditions:
    // 1. if priceType is rebate and rebateType === 'tiered_base'
    // 2. when category is range
    if ((priceType === 'rebate' && rebateType === 'tiered_base') || category === 'range') {
      names.splice(names.indexOf('applicationValue'), 1);
    }

    if (applicationType !== 'targetPrice' && category !== 'formula') names.push('appliedTo');
    return (metadata: IMetadata[]) => getFieldsByName(metadata, names);
  }, [category, priceType, applicationType, customDate, rebateType]);

  const isShowDimensionsFields =
    category == 'range' &&
    ((priceType == 'cumulative_range' && fromTransaction) ||
      (priceType == 'cumulative_range' && scope == 'quote' && !!scopeValue));
  return (
    <Modal
      open={open}
      title={generateModalTitle([
        'Price Recipe',
        mode === Mode.Create ? 'Create' : `Edit ${recipeByIdQuery.data?.name}`
      ])}
      onCancel={handleCloseModal}
      footer={null}
    >
      <Flex vertical gap={16} style={{ height: 'calc(100vh - 226px)' }}>
        <div className="w-full h-[70px] px-[24px] rounded-lg" style={{ background: token.colorPrimaryBg }}>
          <StatusBar
            statuses={[
              { content: 'General' },
              { content: 'Adjustments' },
              { content: 'Conditions' },
              { content: 'ContractAndComments' },
              { content: 'Others' }
            ]}
            activeStatus={activeSection}
            scrollToSection={scrollToSection}
          />
        </div>
        <Form
          form={recipeForm}
          style={{ height: 'calc(100% - 90px)' }}
          layout="vertical"
          className="w-full"
          onValuesChange={handleValuesChange}
        >
          <Flex className="section-wrapper gap-3 flex-col size-full overflow-auto">
            {/* GENERAL */}
            <CollapseBox
              id="general"
              title="General"
              color="colorPrimary"
              skeleton={isFetchingData}
              titleIcon={<AppstoreOutlined className="text-[16px]" />}
              titleLevel={5}
              description="Fill in this information"
              isPriceRecipe
            >
              <FormItemsRenderer fields={generalFields} />
            </CollapseBox>

            {/* ADJUSTMENTS */}
            <CollapseBox
              id="adjustments"
              title="Adjustments"
              color="orange6"
              skeleton={isFetchingData}
              titleIcon={<ControlOutlined className="text-[16px]" />}
              titleLevel={5}
              description="Fill in this information"
              isPriceRecipe
            >
              <Flex className="flex-col gap-3">
                <FormItemsRenderer fields={adjustmentFields} />

                {category == 'deal_max' && ['voucher', 'rebate'].includes(priceType) && !customDate && (
                  <FormItemsRenderer fields={dealMaxCategoryFields} />
                )}

                {isShowDimensionsFields && <FormItemsRenderer fields={rangeDimFields} />}

                {(category == 'range' ||
                  (category == 'deal_max' && priceType == 'rebate' && rebateType == 'tiered_base')) && (
                  <DynamicForm form={rangeDynamicForm} title="Ranges" fields={getRangeMetadata()} listName="ranges" />
                )}

                {/* {category == 'formula1' && (
                  <div className="h-[100px]">
                    <Table
                      table={{
                        rowData: [],
                        columnDefs: mapTableColumns({
                          fields: adjVoucherFields
                        })
                      }}
                    />
                  </div>
                )} */}
              </Flex>
            </CollapseBox>

            {/* FORMULA EXPRESSIONS */}
            {category == 'formula' && (
              <CollapseBox title="Formula Action" titleLevel={5} color="cyan6">
                <Flex vertical gap={8}>
                  <FormulaExpressions form={recipeForm} />
                  <CriteriaRenderer infoForm={recipeForm} criteriaName="calculatedOnCondition" mode={mode} />
                </Flex>
              </CollapseBox>
            )}

            {/* PHASE AND SITE */}
            {category == 'range' && fromTransaction && (
              <div id="dimensions" className="section mb-2">
                <CollapseBox title="Dimensions" titleLevel={5} isPriceRecipe color="cyan6">
                  <DimensionSection form={recipeForm} quoteId={quoteId} editedData={editedData} />
                </CollapseBox>
              </div>
            )}

            {/* CONDITIONS */}
            <CollapseBox
              id="conditions"
              title="Conditions"
              color="volcano7"
              skeleton={isFetchingData}
              titleLevel={5}
              titleIcon={<NodeIndexOutlined className="text-[16px]" />}
            >
              <Flex vertical gap={8}>
                {category == 'deal_max' && priceType == 'buy_x_get_y' ? (
                  <Flex vertical gap={12} className="mt-3">
                    <BuySection infoForm={recipeForm} />
                    <GetSection form={recipeForm} quoteId={scopeValue} />
                  </Flex>
                ) : (
                  <>
                    <CriteriaRenderer infoForm={recipeForm} criteriaName={'pricingCondition'} mode={mode} />
                    {category !== 'formula' && (
                      <CriteriaRenderer mode={mode} infoForm={recipeForm} criteriaName={'appliesOn'} />
                    )}

                    {/* {(isEmpty(pricingCondition) || isEmpty(appliesOn)) && (
                      <Button icon={<PlusOutlined />} className="w-max" onClick={onAddCriteria}>
                        Add Criteria
                      </Button>
                    )} */}
                  </>
                )}
              </Flex>
              <PreviewConditions infoForm={recipeForm} token={token} />
            </CollapseBox>

            {/* CONTRACT AND COMMENTS */}
            <CollapseBox
              id="contractAndComments"
              title="Contract & Comments"
              color="green6"
              skeleton={isFetchingData}
              titleIcon={<CommentOutlined className="text-[16px]" />}
              titleLevel={5}
              description="Add information for Contract & Comments"
            >
              <FormItemsRenderer fields={contractAndCommentsFields} />
            </CollapseBox>

            {/* OTHERS */}
            <CollapseBox
              id="others"
              title="Additional Information"
              color="purple6"
              skeleton={isFetchingData}
              titleLevel={5}
              titleIcon={<FileTextOutlined className="text-[16px]" />}
              description="Add more information for the price recipe"
            >
              <FormItemsRenderer fields={additionalInfoFields} />
            </CollapseBox>
          </Flex>
        </Form>
      </Flex>

      <StepButtons onNext={onSubmit} onCancel={handleCloseModal} nextText={'Save'} loading={postingSetupObject} />
    </Modal>
  );
};

export default PriceRecipeModalForm;
