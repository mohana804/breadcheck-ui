import React, { useEffect, useRef, useState } from 'react';

import { TableOutlined } from '@ant-design/icons';
import { GridApi, IRowNode } from 'ag-grid-community';
import { Form as AntForm, Divider, Flex, Tabs } from 'antd';
import { each, filter, find, includes, isEmpty, last, map } from 'lodash';

import Form from '@/components/common/form/Form';
import Loading from '@/components/common/loading/Loading';
import { getPriceRecipeMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import TableActions from '@/components/common/page/TableActions';
import Button from '@/components/custom/Button';
import Empty from '@/components/custom/Empty';
import Modal from '@/components/custom/Modal';
import Select from '@/components/custom/Select';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetAllSetupObjectsQuery,
  useGetConfigFieldsByObjectQuery,
  useGetCustomSummaryGroupsByConfigIdMutation,
  useGetPricePointSummaryMutation,
  useGetSelectOptionsQuery,
  useGetSummaryGroupsByConfigIdQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { useExecuteSGRecipesMutation } from '@/redux/actions/bagAPI';
import { SummaryGroupLayoutType } from '@/types/catalog';
import { IMetadata } from '@/types/common';

import PriceGroupsTable from '../table/PriceGroupsTable';
import PriceRecipesTable from '../table/PriceRecipesTable';
import SummaryGroupsLevel1Table from '../table/SummaryGroupsLevel1Table';
import SummaryGroupsLevel2Table from '../table/SummaryGroupsLevel2Table';
import SummaryGroupTable from '../table/SummaryGroupsTable';

// import { ThemeContext } from '@/contexts/ThemeContext';

type Props = {
  quote?: any;
  open: boolean;
  configId?: string;
  onCloseModal: () => any;
  currencyIsoCode: any;
};

// eslint-disable-next-line no-unused-vars
const SummaryGroupModal: React.FC<Props> = ({ quote, open, configId, onCloseModal, currencyIsoCode }) => {
  const { refetchBagData, getQuote } = useCatalog();

  const [priceRecipeForm] = AntForm.useForm();
  const applicationType = AntForm.useWatch('applicationType', priceRecipeForm);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const summaryGroupsQuery = useGetSummaryGroupsByConfigIdQuery(configId, { skip: !configId });
  const [layoutType, setLayoutType] = useState<SummaryGroupLayoutType>(SummaryGroupLayoutType.Default);

  const [pGs, setPGs] = useState<any>([]);
  const [priceGroups, setPriceGroups] = useState<any>([]);
  const [priceRecipes, setPriceRecipes] = useState<any>([]);
  const [selectedNodes, setSelectedNodes] = useState<IRowNode[]>([]);
  const [adjActionDisable, setAdjActionDisable] = useState<boolean>(false);
  const [isPriceRecipeModalVisible, setIsPriceRecipeModalVisible] = useState<boolean>(false);
  const [formFields, setFormFields] = useState<IMetadata[]>([]);
  const [options, setOptions] = useState<any[]>([]);
  const [selectedSGData, setSelectedSGdata] = useState<any>({});
  const [pricePointSummary, setPricePointSummary] = useState<any>([]);
  const [fieldName, setFieldName] = useState<string[]>([]);
  const [triggerRefetchPricePOint, setTriggerRefetchPricePoint] = useState(0);
  const [fetchingPricePoint, setFetchingPricePoint] = useState(false);

  const [getSummaryGrps, { isLoading }] = useGetCustomSummaryGroupsByConfigIdMutation();
  const productLineFieldsQuery = useGetConfigFieldsByObjectQuery('ProductLine');
  const allProfilesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.priceProfile });
  const [upsertRecipe, { isLoading: upsertingRecipe }] = useUpsertSetupObjectMutation();
  const [executeSGRecipes, { isLoading: executingSGRecipes }] = useExecuteSGRecipesMutation();
  const [getPricePointSummary, { isLoading: pricePointSummaryLoading }] = useGetPricePointSummaryMutation();
  const gridRef = useRef<GridApi | null>(null);

  const fetchPricePoint = async () => {
    setFetchingPricePoint(true);
    const response = await getPricePointSummary({
      body: fieldName,
      productConfigurationId: configId
    });
    setPricePointSummary(response);
    setFetchingPricePoint(false);
  };
  useEffect(() => {
    if (triggerRefetchPricePOint > 0) {
      fetchPricePoint();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerRefetchPricePOint]);

  useEffect(() => {
    if (open || fieldName) {
      fetchPricePoint();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fieldName]);

  useEffect(() => {
    if (productLineFieldsQuery?.isSuccess) {
      setOptions(map(productLineFieldsQuery?.data, (e) => ({ value: e })));
    }
  }, [productLineFieldsQuery]);

  useEffect(() => {
    getCustomSummaryGroups(configId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configId]);

  useEffect(() => {
    if (!isEmpty(selectedNodes)) {
      const lastNode = last(selectedNodes);
      const findRecipeNameFormat = `SummaryGroup_${lastNode?.key}_${getQuote()?.name}`;
      const findExistingRecipe = find(priceRecipes, (i) => i.name === findRecipeNameFormat);
      if (!isEmpty(findExistingRecipe)) {
        setAdjActionDisable(true);
      } else {
        setAdjActionDisable(false);
      }
    } else {
      setAdjActionDisable(true);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceRecipes, selectedNodes]);

  useEffect(() => {
    if (allProfilesQuery.isSuccess && selectOptionsQuery.isSuccess && !isEmpty(selectOptionsQuery.data)) {
      const stdProfile: any = find(allProfilesQuery?.data, (e) => e?.isStandard && e?.type === 'price');
      const applicationOnOptions = map(stdProfile?.steps, (e) => {
        return { id: e?.pricePoint, name: e?.pricePoint };
      });
      const desiredFields =
        applicationType === 'targetPrice'
          ? ['applicationType', 'applicationValue']
          : ['applicationType', 'applicationValue', 'pricingStrategy'];
      setFormFields(
        filter(
          getPriceRecipeMetadata({
            applicationOnOptions,
            selectionMap: selectOptionsQuery.data,
            fromTransaction: true
          }),
          (i) => includes(desiredFields, i.name)
        )
      );
      priceRecipeForm.setFieldsValue({ applicationType: 'amount', pricingStrategy: 'discount' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allProfilesQuery, getQuote, selectOptionsQuery]);

  const getCustomSummaryGroups = async (configId: any) => {
    if (configId) {
      const summaryGrpsResp: any = await getSummaryGrps({ configId, quoteId: getQuote()?.id });

      const isSuccess = dispatchResponseMessage({
        entity: 'Summary Groups',
        response: summaryGrpsResp?.data,
        successMessage: <>Fetched Custom Summary Groups successfully.</>,
        errorMessage: <>Fetching Custom Summary Groups failed.</>
      });
      if (isSuccess) {
        // priceGroupsForm.setFieldValue(
        //   'priceGroups',
        //   map(summaryGrpsResp?.data?.data?.priceGroups, (i) => i.name)
        // );
        setPGs(summaryGrpsResp?.data?.data?.priceGroups);
        setPriceGroups(summaryGrpsResp?.data?.data?.summaryGroupMap);
        setPriceRecipes(summaryGrpsResp?.data?.data?.recipesMap);
      }
    }
  };

  const onSyncClick = async () => {
    let response = null;
    if (layoutType === SummaryGroupLayoutType.Default) {
      await summaryGroupsQuery?.refetch();
      refetchBagData();
      response = { data: 'success' };
    } else if (layoutType === SummaryGroupLayoutType.Custom) {
      response = await getSummaryGrps({ configId, quoteId: getQuote()?.id });
    } else if (layoutType === SummaryGroupLayoutType.Level1 || layoutType === SummaryGroupLayoutType.Level2) {
      // await pricePointSummaryQuery?.refetch();
      setTriggerRefetchPricePoint((prev) => prev + 1);
      response = { data: 'success' };
    }
    dispatchResponseMessage({
      entity: 'Summary Groups',
      response,
      successMessage: <>Refreshed {layoutType} Summary Groups successfully.</>,
      errorMessage: <>Fetching {layoutType} Summary Groups failed.</>
    });
  };

  const onSelectPriceGroups = (value: string[]) => {
    const formattedPriceGroups = value.map((name, index) => ({
      name,
      sequence: index
    }));

    setPGs(formattedPriceGroups);
  };

  const onSubmitPG = async () => {
    if (!isEmpty(pGs)) {
      const customerBundleProductsPayload = {
        configId,
        priceGroups: pGs,
        quoteId: getQuote()?.id
      };

      const summaryGrpsResp: any = await getSummaryGrps(customerBundleProductsPayload);

      const isSuccess = dispatchResponseMessage({
        entity: 'Summary Groups',
        response: summaryGrpsResp?.data,
        successMessage: <>Fetched Custom Summary Groups successfully.</>,
        errorMessage: <>Fetching Custom Summary Groups failed.</>
      });
      if (isSuccess) setPriceGroups(summaryGrpsResp?.data?.data?.summaryGroupMap);
    }
  };

  const handleFinish = async (values: any) => {
    //console.log(pGs, selectedNodes);
    // const filterdGroups = filter(selectedNodes, i => i.group);
    // const parentGroups = filter(filterdGroups , i => i.level === 0)

    //const leafGroups = filter(filterdGroups, i => i.leafGroup)
    //const allConditions = map(selectedNodes, (node) => getPricingCondition(node));
    // console.log(allConditions);
    // try {
    //   const recipePromises = allConditions.map(async (condition) => {
    //     const response: any = await upsertRecipe({
    //       getByIdPathName: ApiPathNames.Setup.priceRecipe,
    //       getAllPathName: ApiPathNames.Setup.priceRecipe,
    //       pathName: ApiPathNames.Setup.priceRecipe,
    //       payload: {
    //         ...values,
    //         appliedOn: condition,
    //         name: `SummaryGroup_${last(selectedNodes)?.key}_${getQuote()?.name}`,
    //         profileType: 'quote',
    //         scope: 'quote',
    //         scopeId: getQuote()?.id,
    //         scopeValue: getQuote()?.id,
    //         category: 'simple_pricing',
    //         priceType: 'simple_pricing_one_off'
    //       }
    //     });

    //     return response;
    //   });
    //   const responses: any = await Promise.all(recipePromises);

    //const condition = `productLine.${lastSelectedNode.field} == ${lastSelectedNode?.key?.includes('Unknown_') ? null : value}`;

    try {
      const response: any = await upsertRecipe({
        getByIdPathName: ApiPathNames.Setup.priceRecipe,
        getAllPathName: ApiPathNames.Setup.priceRecipe,
        pathName: ApiPathNames.Setup.priceRecipe,
        payload: {
          ...values,
          appliedOn: selectedSGData?.condition,
          name: `SG_${selectedSGData?.summayGroupName}_${getQuote()?.name}`,
          displayName: `SG_${selectedSGData?.summayGroupName}`,
          profileType: 'summaryGroup',
          scope: 'quote',
          scopeId: getQuote()?.id,
          scopeValue: getQuote()?.id,
          category: 'simple_pricing',
          priceType: 'one_off'
        }
      });

      if (response?.data?.statusCode === 200 || response?.data?.statusCode === 201) {
        dispatchResponseMessage({ response, entity: 'Price Recipe', name: '' });
        //dispatchResponseMessage({ response: responses[0], entity: 'Price Recipe', name: '' });

        await executeSGRecipes({ configId, quoteId: getQuote()?.id });

        priceRecipeForm.resetFields();
        gridRef?.current?.forEachNode((childNode: any) => {
          childNode.setSelected(false);
        });
        // refresh summary groups
        await getSummaryGrps({ configId, quoteId: getQuote()?.id });
        setSelectedNodes([]);
        closePriceRecipeModal();
        refetchBagData?.();
      } else {
        dispatchResponseMessage({ response, entity: 'Price Recipe', messageType: 'warning', name: '' });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getPricingCondition = (node: IRowNode) => {
    const allNodeConditions: string[] = [];
    if (node.key) {
      const [key, value] = node.key.split('=');
      if (node.field === 'kvTags') {
        if (value) {
          allNodeConditions.unshift(`kvTags['${key}'] contains '${value}'`);
        }
      } else {
        allNodeConditions.unshift(
          `productLine.${node.field} == '${node?.key?.includes('Unknown_') ? null : node.key}'`
        );
      }
      if (node.parent && node.parent.level >= 0) {
        allNodeConditions.unshift(...getPricingCondition(node.parent));
      }
    }
    return allNodeConditions;
  };

  const onCancel = () => {
    setPGs([]);
    setPriceGroups([]);
    setPriceRecipes([]);
    onCloseModal();
  };

  const openPriceRecipeModal = () => {
    let summayGroupName = '';
    const lastSelectedNode: any = last(selectedNodes);
    each(selectedNodes, (i) => {
      summayGroupName += i.key;
      if (lastSelectedNode.id !== i.id) {
        summayGroupName += '-';
      }
    });

    const condition = selectedNodes.map((node) => {
      return !isEmpty(getPricingCondition(node)) ? `(${getPricingCondition(node)?.join(' && ')})` : [];
    });

    if (!isEmpty(condition?.flat())) {
      setSelectedSGdata({
        condition: condition.join(' || '),
        summayGroupName
      });
    } else {
      dispatchResponseMessage({
        entity: 'Summary Group-Price Recipe',
        response: {},
        messageType: 'warning',
        warningMessage: 'Condition Data Not Found'
      });
      return;
    }

    const findExistingRecipe = find(priceRecipes, (i) => i.appliedOn === condition);
    if (!isEmpty(findExistingRecipe)) {
      dispatchResponseMessage({
        response: {},
        messageType: 'warning',
        warningMessage: 'Price Recipe Already Existing!'
      });
      return;
    }
    //console.log(condition, summayGroupName);
    setIsPriceRecipeModalVisible(true);
  };

  const closePriceRecipeModal = async () => {
    setSelectedSGdata({});
    setIsPriceRecipeModalVisible(false);
    await getCustomSummaryGroups(configId);
  };

  return (
    <Modal
      open={!!open}
      title={<span className="rowTitle">Summary Groups</span>}
      onCancel={onCancel}
      footer={null}
      width="85%"
    >
      <TableActions
        hiddenDropdown={true}
        leftActions={
          <Tabs
            className="w-[436px] [&_.ant-tabs-nav]:m-0"
            size="small"
            activeKey={layoutType}
            onChange={(key) => {
              if (key === SummaryGroupLayoutType.Level1) setFieldName(['l1Description']);
              if (key === SummaryGroupLayoutType.Level2) setFieldName(['l2BGDescription']);
              setLayoutType(key as SummaryGroupLayoutType);
            }}
            items={Object.values(SummaryGroupLayoutType).map((layout) => ({
              id: layout,
              key: layout,
              label: layout,
              icon: <TableOutlined />
            }))}
          />
        }
        objectName="summarygroups"
        onReload={onSyncClick}
        rightActions={
          <>
            {layoutType === SummaryGroupLayoutType.Custom && (
              <Button key="import" size="large" disabled={adjActionDisable} onClick={openPriceRecipeModal}>
                Apply Adjustments
              </Button>
            )}
          </>
        }
      />
      {layoutType === SummaryGroupLayoutType.Custom && (
        <>
          <Flex className="w-full items-end gap-2 mb-2">
            <div className="flex-1">
              {/* <GenericFormItem
                field={{
                  cellClass: 'cell',
                  name: 'priceGroups',
                  type: FieldDataTypes.picklist,
                  hide: false,
                  isEditable: true,
                  rules: [{ required: true }],
                  isViewable: true,
                  label: 'Price Groups',
                  options: options,
                  onChange: onSelectPriceGroups,
                  optionsKeyField: 'id',
                  optionsNameField: 'name',
                  span: 12,
                  maxTagCount: 'responsive'
                }}
                select={{
                  value: pGs?.map((item: any) => item.name),
                  mode: 'multiple'
                }}
              /> */}
              <Select
                className="w-full"
                mode="multiple"
                size="large"
                value={pGs?.map((item: any) => item.name)}
                options={options}
                onChange={onSelectPriceGroups}
              />
            </div>
            <Button
              type="primary"
              size="middle"
              style={{ width: '100%', fontSize: '14px' }}
              loading={isLoading}
              onClick={onSubmitPG}
              className="m-0"
              htmlType="button"
            >
              Submit
            </Button>
          </Flex>
          {!isEmpty(priceGroups) && (
            <div style={{ height: 'auto' }}>
              <Divider style={{ margin: '1rem 0' }} />
              <Title>Summary Groups</Title>
              <PriceGroupsTable
                isLoading={isLoading}
                columns={pGs}
                gridRef={gridRef}
                priceGroups={priceGroups}
                setSelectedNodes={setSelectedNodes}
              />
            </div>
          )}
          {isEmpty(priceGroups) && <Empty type="colorful" />}
          {!isEmpty(priceRecipes) && (
            <div style={{ height: 'auto' }}>
              <PriceRecipesTable
                isLoading={isLoading}
                priceRecipes={priceRecipes}
                configId={configId}
                quoteId={getQuote()?.id}
              />
            </div>
          )}
        </>
      )}
      {layoutType === SummaryGroupLayoutType.Default && (
        <SummaryGroupTable
          configId={configId}
          summaryGroupsQuery={summaryGroupsQuery}
          refetchBagData={refetchBagData}
          onCloseModal={onCloseModal}
        />
      )}
      {layoutType === SummaryGroupLayoutType.Level1 && (
        <SummaryGroupsLevel1Table
          pricePointSummary={pricePointSummary}
          selectOptionsQuery={selectOptionsQuery}
          allProductsQuery={allProfilesQuery}
          gridRef={gridRef}
          currencyIsoCode={currencyIsoCode}
          isLoading={pricePointSummaryLoading}
        />
      )}
      {layoutType === SummaryGroupLayoutType.Level2 && (
        <SummaryGroupsLevel2Table
          selectOptionsQuery={selectOptionsQuery}
          allProductsQuery={allProfilesQuery}
          pricePointSummary={pricePointSummary}
          setFieldName={setFieldName}
          fieldName={fieldName}
          currencyIsoCode={currencyIsoCode}
          isLoading={pricePointSummaryLoading}
        />
      )}
      {
        <Modal
          open={isPriceRecipeModalVisible}
          title={generateModalTitle(['Price Recipe', 'Create'])}
          onCancel={closePriceRecipeModal}
          footer={null}
        >
          <>Name: {`SummaryGroup_${selectedSGData.summayGroupName}_${getQuote()?.name}`}</>
          <Form form={priceRecipeForm} fields={formFields} onFinish={handleFinish} onCancel={closePriceRecipeModal} />
          {(upsertingRecipe || executingSGRecipes || pricePointSummaryLoading || fetchingPricePoint) && <Loading />}
        </Modal>
      }
    </Modal>
  );
};

export default SummaryGroupModal;
