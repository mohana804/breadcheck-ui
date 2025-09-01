'use client';

import React, { useRef } from 'react';

import { Form as AntForm, Steps } from 'antd';
// import axios from 'axios';
import axios from 'axios';
import dayjs from 'dayjs';
import { renderAsync } from 'docx-preview';
import { camelCase, filter, includes, map, startCase } from 'lodash';

import Form from '@/components/common/form/Form';
import { dateFields, formatCorrectFormValues } from '@/components/common/form/util';
import { getContractMetadata } from '@/components/common/metadata/clm';
import { generateModalTitle } from '@/components/common/modal/helper';
import SkeletonRows from '@/components/common/SkeletonRows';
import StepButtons from '@/components/common/StepButtons';
import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useFilterClm from '@/hooks/useFilterClm';
import useFilterCrm from '@/hooks/useFilterCrm';
import {
  useFilterQuoteMutation,
  useGetAllCrmObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetRbacObjectByIdQuery,
  useGetSelectOptionsQuery,
  useGetAccountRelatedEntitiesQuery
} from '@/redux/actions';
import { useGetDocGenObjectQuery, usePostPreprocessContractMutation, useUpsertContractMutation } from '@/redux/actions';
import { useGetAllSetupObjectsQuery } from '@/redux/actions/setupAPI';
import { clm_types, crm_types } from '@/types/api';
import { ContractInformationStep, IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { getLocalStorage } from '@/utils/localStorage';
import { mapSelectionValue } from '@/utils/selection';

import GenerateDocumentModal from '../GenerateDocumentModal';
import { getContractLabelFieldsByType, getContractRequiredFieldsByType } from '../helper';
import SendToReviewModal from '../SendToReviewModal';
import ContractDocSignStep from './ContractDocSignStep';
import { addNameById, ContractPayload } from './helper';
// import { getUtcTimestampInMS } from '@/utils/dateUtils';

type Props = {
  open: boolean;
  contractType: string;
  mode?: Mode;
  editedData?: any;
  onClose: () => any;
  onRefetchData?: () => any;
  typeDisplayName?: string; // Added to accept typeDisplayName from ContractLayout
  initialStep?: string;
  onOpenInlineEditModal?: (data: any) => void; //eslint-disable-line
};

export const docGen_uri = process.env.NEXT_PUBLIC_DOCGEN_URI;

const ContractFormModal: React.FC<Props> = ({
  open,
  contractType,
  mode,
  editedData,
  onClose,
  onRefetchData,
  typeDisplayName,
  initialStep,
  onOpenInlineEditModal
}) => {
  const [contractForm] = AntForm.useForm();
  const accountId = AntForm.useWatch('accountId', contractForm);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const styleRef = useRef<HTMLDivElement | null>(null);

  // eslint-disable-next-line
  // const contractType = AntForm.useWatch('type', contractForm);

  // STATES
  const [currentStep, setCurrentStep] = React.useState<ContractInformationStep>(ContractInformationStep.GENERAL);
  const [contractMetadata, setContractMetadata] = React.useState<IMetadata[]>([]);
  const [updatedInformation, setUpdatedInformation] = React.useState<IContract | undefined>(undefined);
  const [isFormInitialized, setIsFormInitialized] = React.useState(false);

  // QUERIES & MUTATIONS
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 }, { skip: !mode });
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: !mode });
  const agreementsByContractIdQuery = useGetDocGenObjectQuery(
    { pathName: `${ApiPathNames.DocGen.agreement_by_contract}/${editedData?.id || updatedInformation?.id}` },
    { skip: !editedData?.id && !updatedInformation?.id, refetchOnMountOrArgChange: true }
  );

  const contractDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  //contract team by id
  const contractTeamByIdQuery = useGetRbacObjectByIdQuery(
    { id: getLocalStorage('uuid'), pathName: `${ApiPathNames.Rbac.contractTeam}/user` },
    { skip: !getLocalStorage('uuid') }
  );
  const { data: accountRelatedEntities } = useGetAccountRelatedEntitiesQuery(
    {
      name: 'Contact',
      page: 0,
      parentId: accountId || 'c89c79a0-a9cd-4486-9f56-531a1529e3fa',
      size: 20,
      type: 'Contact'
    },
    { skip: !accountId }
  );

  const { filter: filterOpps, data: filteredOppsData } = useFilterCrm({ type: crm_types.opportunities });
  const { filter: filterContracts, data: filteredContractsData } = useFilterClm({ type: clm_types.contracts });
  const [filterQuotes, { data: filteredQuotesData }] = useFilterQuoteMutation();
  const [upsertContract, { isLoading: PostingContract }] = useUpsertContractMutation();
  const [postPreprocessContract] = usePostPreprocessContractMutation();

  React.useEffect(() => {
    if (open && initialStep && mode === Mode.Edit) {
      if (initialStep === ContractInformationStep.CONTRACT_DETAILS) {
        setCurrentStep(ContractInformationStep.CONTRACT_DETAILS);
      }
    } else if (open) {
      setCurrentStep(ContractInformationStep.GENERAL);
    }
  }, [open, initialStep, mode]);

  React.useEffect(() => {
    if (accountId && allAccountsQuery?.data?.data) {
      filterOpps({ options: { accountId }, page: 0, size: 999 });
      filterQuotes({ filter: { accountId }, page: 0, size: 999 });
      filterContracts({ options: { account: accountId }, page: 0, size: 999 });

      const accountOptions = allAccountsQuery.data.data;
      const selectedAccount = accountOptions.find((acc: any) => acc.id === accountId);

      if (selectedAccount) {
        const updates: {
          counterpartyAddress?: string;
          counterpartyName?: string;
          counterpartyReviewerName?: string;
          counterpartyReviewerEmail?: string;
          counterpartySignerName?: string;
          counterpartySignerEmail?: string;
          counterpartySignerTitle?: string;
        } = {};
        // Removed auto-population of counterpartyName

        if (Object.keys(updates).length > 0) {
          contractForm.setFieldsValue(updates);
          console.log('Applied counterparty defaults:', updates);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountId, allAccountsQuery?.data, contractForm]);

  React.useEffect(() => {
    if (accountRelatedEntities) {
      console.log('Account related entities fetched:', accountRelatedEntities);
    }
  }, [accountRelatedEntities]);

  React.useEffect(() => {
    if (open && !isFormInitialized) {
      if (mode === Mode.Edit && editedData) {
        contractForm.resetFields();
        setUpdatedInformation(editedData);
        handleSetFieldsValue(editedData);
      } else if (mode === Mode.Create) {
        // Reset form and set default date values for new contract
        contractForm.resetFields();
        const today = dayjs();
        const initialValues: any = {
          contractStartDate: today,
          contractEndDate: today.add(364, 'day'),
          effectiveDate: today,
          expirationDate: today.add(364, 'day'),
          type: contractType,
          currencyIsoCode: 'USD', // Set default currency to USD
          counterpartyPaper: true
        };

        // Apply picklist defaults if data is available
        if (selectOptionsQuery?.data) {
          const currentCommodity = contractForm.getFieldValue('commodity');
          const currentDepartment = contractForm.getFieldValue('department');
          const currentTermLength = contractForm.getFieldValue('termLength');
          const currentTermType = contractForm.getFieldValue('termType');

          if (!currentCommodity) {
            const commodityValue = mapSelectionValue(selectOptionsQuery.data, 'Hardware');
            initialValues.commodity = commodityValue;
          }
          if (!currentDepartment) {
            const departmentValue = mapSelectionValue(selectOptionsQuery.data, 'Procurement');
            initialValues.department = departmentValue;
          }
          if (!currentTermLength) {
            const termLengthValue = mapSelectionValue(selectOptionsQuery.data, '1 Year');
            initialValues.termLength = termLengthValue;
          }
          if (!currentTermType) {
            const termTypeValue = mapSelectionValue(selectOptionsQuery.data, 'Fixed');
            initialValues.termType = termTypeValue;
          }
        }

        contractForm.setFieldsValue(initialValues);
        console.log('Initial form values set:', initialValues);
      }
      setIsFormInitialized(true);
      // Apply picklist and counterparty defaults in CONTRACT_DETAILS for Mode.Create
    } else if (
      open &&
      mode === Mode.Create &&
      currentStep === ContractInformationStep.CONTRACT_DETAILS &&
      selectOptionsQuery?.data
    ) {
      const currentCommodity = contractForm.getFieldValue('commodity');
      const currentDepartment = contractForm.getFieldValue('department');
      const currentTermLength = contractForm.getFieldValue('termLength');
      const currentTermType = contractForm.getFieldValue('termType');
      // eslint-disable-next-line
      // eslint-disable-next-line
      const currentAccountId = contractForm.getFieldValue('accountId');
      const currentCurrencyIsoCode = contractForm.getFieldValue('currencyIsoCode');

      const updates: any = {};

      // Apply picklist defaults
      if (!currentCommodity) {
        const commodityValue = mapSelectionValue(selectOptionsQuery.data, 'Hardware');
        updates.commodity = commodityValue;
      }
      if (!currentDepartment) {
        const departmentValue = mapSelectionValue(selectOptionsQuery.data, 'Procurement');
        updates.department = departmentValue;
      }
      if (!currentTermLength) {
        const termLengthValue = mapSelectionValue(selectOptionsQuery.data, '1 Year');
        updates.termLength = termLengthValue;
      }
      if (!currentTermType) {
        const termTypeValue = mapSelectionValue(selectOptionsQuery.data, 'Fixed');
        updates.termType = termTypeValue;
      }
      if (!currentCurrencyIsoCode) {
        updates.currencyIsoCode = 'USD'; // Set default currency to USD
      }

      // Apply counterparty defaults in CONTRACT_DETAILS for Mode.Create
      if (allAccountsQuery?.data?.data) {
        const selectedAccount = currentAccountId
          ? allAccountsQuery.data.data.find((acc: any) => acc.id === currentAccountId)
          : allAccountsQuery.data.data.find(
              (acc: any) =>
                acc.name.toLowerCase() === 'nvidia' ||
                acc.name.toLowerCase() === 'nvidia corporation' ||
                acc.name.toLowerCase() === 'apple inc'
            );

        if (selectedAccount) {
          if (!currentAccountId) {
            updates.accountId = selectedAccount.id;
          }
          // Removed auto-population of counterpartyName
        }
      }

      if (Object.keys(updates).length > 0) {
        contractForm.setFieldsValue(updates);
        console.log('Applied defaults in CONTRACT_DETAILS:', updates);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    mode,
    editedData,
    contractForm,
    currentStep,
    contractType,
    selectOptionsQuery?.data,
    allAccountsQuery?.data,
    isFormInitialized
  ]);
  React.useEffect(() => {
    // Only sync dates in CONTRACT_DETAILS step and when form is initialized
    if (currentStep === ContractInformationStep.CONTRACT_DETAILS && isFormInitialized) {
      const contractEndDate = contractForm.getFieldValue('contractEndDate');
      const currentExpirationDate = contractForm.getFieldValue('expirationDate');

      // If contractEndDate exists and expirationDate is different, update expirationDate
      if (
        contractEndDate &&
        (!currentExpirationDate || !dayjs(contractEndDate).isSame(dayjs(currentExpirationDate), 'day'))
      ) {
        contractForm.setFieldValue('expirationDate', contractEndDate);
        console.log('Synced expiration date with contract end date:', contractEndDate);
      }
    }
  }, [contractForm.getFieldValue('contractEndDate'), currentStep, isFormInitialized]);

  React.useEffect(() => {
    const isAllDataFetched = contractDefQuery.isSuccess && allAccountsQuery.isSuccess && selectOptionsQuery.isSuccess;

    if (isAllDataFetched) {
      const oppOptions = filteredOppsData?.data;
      const quoteOptions = filteredQuotesData;
      const accountOptions = allAccountsQuery.data?.data;
      const productOptions = allProductsQuery.data;
      const contractOptions = filteredContractsData?.data;
      const paymentTermsOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.payment_terms];
      const terminationTermsOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.termination_terms];
      const termTypeOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.termType];
      const ndaDocumentOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.ndaDocument];
      const commodityOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.commodity];
      const departmentOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.department];
      const termLengthOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.termLength];
      const counterpartyOptions =
        accountRelatedEntities?.map((contact: any) => ({
          id: contact.id,
          name: contact.name
        })) || [];

      console.log('Counterparty options in metadata useEffect:', counterpartyOptions);

      const effectiveContractType =
        mode === Mode.Edit && updatedInformation?.type
          ? updatedInformation.type
          : mode === Mode.Edit && editedData?.type
            ? editedData.type
            : mode === Mode.Create
              ? contractType
              : undefined;

      const metadata = getContractMetadata({
        mode,
        entityDef: contractDefQuery?.data,
        oppOptions,
        contractOptions,
        termTypeOptions,
        ndaDocumentOptions,
        commodityOptions,
        departmentOptions,
        termLengthOptions,
        currentStep,
        quoteOptions,
        contractType: effectiveContractType,
        contractTeamOptions: contractTeamByIdQuery.data,
        selectionMap: selectOptionsQuery.data,
        accountOptions
      });

      const editFields = filter(metadata, (e: IMetadata) => e.isEditable);

      setContractMetadata((prev) => {
        let newMetadata: IMetadata[] = [];
        if (currentStep === ContractInformationStep.GENERAL) {
          newMetadata = filter(editFields, (e: IMetadata) => e.name !== 'name');
        } else if (currentStep === ContractInformationStep.CONTRACT_DETAILS) {
          const requiredFields = getContractRequiredFieldsByType({
            type: effectiveContractType,
            accountOptions,
            productOptions,
            contractOptions,
            paymentTermsOptions,
            terminationTermsOptions,
            termTypeOptions,
            ndaDocumentOptions,
            commodityOptions,
            departmentOptions,
            termLengthOptions,
            currentStep,
            counterpartyOptions
          });
          // Concatenate and sort fields by required status
          const combinedFields = [...editFields, ...requiredFields].sort((a, b) => {
            const aRequired = a.rules?.some((rule: any) => rule.required) ? 1 : 0;
            const bRequired = b.rules?.some((rule: any) => rule.required) ? 1 : 0;
            return bRequired - aRequired;
          });
          newMetadata = getContractLabelFieldsByType(effectiveContractType, combinedFields, counterpartyOptions);
        } else {
          newMetadata = prev;
        }

        return JSON.stringify(prev) !== JSON.stringify(newMetadata) ? newMetadata : prev;
      });

      if (!contractType && updatedInformation && mode === Mode.Edit) {
        handleSetFieldsValue(updatedInformation);
      }
    }
    // handleSetFieldsValue;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    currentStep,
    contractType,
    contractDefQuery.isSuccess,
    contractDefQuery.data,
    contractTeamByIdQuery,
    allAccountsQuery.isSuccess,
    allAccountsQuery.data,
    allProductsQuery.data,
    updatedInformation,
    selectOptionsQuery.isSuccess,
    selectOptionsQuery.data,
    filteredOppsData,
    filteredQuotesData,
    filteredContractsData,
    accountRelatedEntities
  ]);
  const handleSetFieldsValue = (data: IContract) => {
    console.log('handleSetFieldsValue called with data:', data);
    const today = dayjs();
    const contractStartDate = data.contractStartDate ? dayjs(data.contractStartDate) : today;
    const accountId = data.accountId || contractForm.getFieldValue('accountId');
    let counterpartyAddress = data.counterpartyAddress;
    let counterpartyName = data.counterpartyName;
    let counterpartyReviewerName = data.counterpartyReviewerName;
    let counterpartyReviewerEmail = data.counterpartyReviewerEmail;
    let counterpartySignerName = data.counterpartySignerName;
    let counterpartySignerEmail = data.counterpartySignerEmail;
    let counterpartySignerTitle = data.counterpartySignerTitle;
    let commodity = data.commodity;
    let department = data.department;
    let termLength = data.termLength;
    let termType = data.termType;
    let expirationDate = data.expirationDate ? dayjs(data.expirationDate) : today.add(364, 'day');

    if (accountId && allAccountsQuery?.data?.data) {
      const accountOptions = allAccountsQuery.data.data;
      const selectedAccount = accountOptions.find((acc: any) => acc.id === accountId);
      if (selectedAccount) {
        // Removed auto-population of counterpartyName
      }
    }

    // Set default picklist values if not already set
    if (selectOptionsQuery?.data) {
      if (!commodity) {
        commodity = mapSelectionValue(selectOptionsQuery.data, 'Hardware');
      }
      if (!department) {
        department = mapSelectionValue(selectOptionsQuery.data, 'Procurement');
      }
      if (!termLength) {
        termLength = mapSelectionValue(selectOptionsQuery.data, '1 Year');
      }
      if (!termType) {
        termType = mapSelectionValue(selectOptionsQuery.data, 'Fixed');
      }
    }

    const fieldValues = {
      ...data,
      status: startCase(data?.status || 'draft'),
      tags: map(data?.tags, (tag) => tag.id),
      contractStartDate,
      contractEndDate: data.contractEndDate ? dayjs(data.contractEndDate) : contractStartDate.add(364, 'day'),
      effectiveDate: data.effectiveDate ? dayjs(data.effectiveDate) : contractStartDate,
      expirationDate,
      subType: data.type === 'Amendment' ? mapSelectionValue(selectOptionsQuery?.data, data.subType) : data.subType,
      type: data.type,
      counterpartyAddress,
      counterpartyName,
      counterpartyReviewerName,
      counterpartyReviewerEmail,
      counterpartySignerName,
      counterpartySignerEmail,
      counterpartySignerTitle,
      commodity,
      department,
      termLength,
      termType
    };

    const currentValues = contractForm.getFieldsValue();
    if (JSON.stringify(currentValues) !== JSON.stringify(fieldValues)) {
      contractForm.setFieldsValue(formatCorrectFormValues(fieldValues));
      console.log('Set form values:', fieldValues);
    }
  };

  const handleRefetch = () => {
    allProductsQuery.refetch();
    agreementsByContractIdQuery.refetch();
  };
  // eslint-disable-next-line no-unused-vars

  const triggerPreprocessContract = async (contractId: string) => {
    try {
      await postPreprocessContract({ contractId }).unwrap();
    } catch (error) {
      console.error('Preprocess contract error:', error);
      dispatchResponseMessage({
        response: { error: { message: 'Failed to trigger contract preprocessing' } },
        entity: 'Contract'
      });
    }
  };

  const handleSubmit = async () => {
    try {
      const values = contractForm.getFieldsValue();
      let payload = {
        ...updatedInformation,
        ...values,
        type: contractType,
        contractId: editedData?.parentId,
        contractName: editedData?.parentName
      };

      // if (mode === Mode.Create && !payload.name) {
      //   payload.name = getContractName();
      // }

      // Convert date fields to Unix timestamps
      const extendedDateFields = [...dateFields, 'expirationDate'];
      extendedDateFields.forEach((field) => {
        if (payload[field]) {
          payload[field] = Math.floor(dayjs(payload[field]).valueOf());
        }
      });

      addNameById(payload, 'accountId', 'accountName', allAccountsQuery?.data?.data);
      addNameById(payload, 'companySignedById', 'companySignedByName', allAccountsQuery?.data);
      addNameById(payload, 'opportunityId', 'opportunityName', filteredOppsData?.data);
      addNameById(payload, 'quoteId', 'quoteName', filteredQuotesData);
      addNameById(payload, 'parentContractId', 'parentContractName', filteredContractsData?.data);
      addNameById(payload, 'primaryContractId', 'primaryContractName', filteredContractsData?.data);

      const response: any = await upsertContract({
        ...payload,
        status: mode === Mode.Create ? 'draft' : camelCase(payload.status)
      });

      const isSuccess = dispatchResponseMessage({
        response,
        entity: 'Contract',
        type: 'save',
        name: payload.name || 'Contract'
      });
      if (isSuccess) {
        const contractId = response.data?.data?.[0]?.id;
        handleRefetch();
        setUpdatedInformation(response.data?.data?.[0] || payload);
        // if (mode === Mode.Create) setContractId(response.data?.data?.[0].id);
        if (contractId) {
          await triggerPreprocessContract(contractId);
        }
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      dispatchResponseMessage({
        response: { error: { message: error.message || 'Failed to save contract' } },
        entity: 'Contract'
      });
    }
  };

  const getDocxToHtml = async (id: string): Promise<string | null> => {
    try {
      const token = getLocalStorage('accessToken');
      const url = `${docGen_uri}/docx-to-html/${id}`;
      const response = await axios({
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET',
        url
      });
      const contentHtml = await response?.data?.data;
      return contentHtml;
    } catch (error: any) {
      console.log('error: ', error);
    }
    return null;
  };

  const handlePreviewFile = async (id: string, tab: ClmRenderType) => {
    const foundFile = agreementsByContractIdQuery.data?.[0];
    if (!foundFile) {
      return;
    }
    try {
      const token = getLocalStorage('accessToken');
      const response = await axios({
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        method: 'GET',
        responseType: 'blob',
        url: `${docGen_uri}/download-agreement/${id}`
      });

      let fullHtml = '';
      if (foundFile.fileType === 'docx') {
        const htmlFromApi = await getDocxToHtml(id);
        if (htmlFromApi) {
          fullHtml = htmlFromApi;
        } else {
          if (!bodyRef.current) {
            bodyRef.current = document.createElement('div');
          }
          if (!styleRef.current) {
            styleRef.current = document.createElement('div');
          }
          if (bodyRef.current && styleRef.current) {
            await renderAsync(response.data, bodyRef.current, styleRef.current, {
              className: 'docx',
              inWrapper: false,
              renderChanges: true
            });
            const content = bodyRef.current.innerHTML;
            fullHtml = `${content}`;
          } else {
            throw new Error('Failed to initialize bodyRef or styleRef');
          }
        }
      } else {
        // PDF handling is temporarily not implemented here
        return;
      }

      if (tab === ClmRenderType.InlineEdit) {
        onOpenInlineEditModal?.({
          documentId: foundFile?.id,
          contractId: foundFile?.contractId,
          fileName: foundFile.file?.name,
          fileInfo: foundFile,
          html: fullHtml,
          source: 'preview'
        });
      }
    } catch (error: any) {
      console.error('Error in handlePreviewFile:', error.message);
    }
  };

  const handleCancel = async () => {
    contractForm.resetFields();
    setUpdatedInformation(undefined);
    setCurrentStep(ContractInformationStep.GENERAL);
    setIsFormInitialized(false);
    onClose();
    onRefetchData?.();
  };

  const handleSave = async () => {
    try {
      await contractForm.validateFields();
      const values = contractForm.getFieldsValue();
      let payload: ContractPayload = {
        ...(mode === Mode.Edit ? editedData : {}),
        ...updatedInformation,
        ...values,
        contractId: editedData?.parentId,
        contractName: editedData?.parentName,
        status:
          mode === Mode.Create
            ? 'draft'
            : camelCase(values.status || updatedInformation?.status || editedData?.status || 'draft'),
        counterpartyPaper: values.counterpartyPaper ?? updatedInformation?.counterpartyPaper ?? false,
        type: mode === Mode.Create ? contractType : values.type || updatedInformation?.type || editedData?.type
      };

      // Convert date fields to Unix timestamps
      const extendedDateFields = [...dateFields, 'expirationDate'];
      extendedDateFields.forEach((field) => {
        if (payload[field]) {
          payload[field] = Math.floor(dayjs(payload[field]).valueOf());
        }
      });

      addNameById(payload, 'accountId', 'accountName', allAccountsQuery?.data?.data);
      addNameById(payload, 'companySignedById', 'companySignedByName', allAccountsQuery?.data);
      addNameById(payload, 'opportunityId', 'opportunityName', filteredOppsData?.data);
      addNameById(payload, 'quoteId', 'quoteName', filteredQuotesData);
      addNameById(payload, 'parentContractId', 'parentContractName', filteredContractsData?.data);
      addNameById(payload, 'primaryContractId', 'primaryContractName', filteredContractsData?.data);

      const response: any = await upsertContract(payload);
      const isSuccess = dispatchResponseMessage({
        response,
        entity: 'Contract',
        type: 'save',
        name: payload.name || 'Contract'
      });

      if (isSuccess) {
        const contractId = response.data?.data?.[0]?.id;
        setUpdatedInformation(response.data?.data?.[0]);
        handleRefetch();
        onRefetchData?.();
        contractForm.setFieldsValue(formatCorrectFormValues(response.data?.data?.[0] || payload));
        if (contractId) {
          await triggerPreprocessContract(contractId);
        }
        handleCancel();
      }
    } catch (error: any) {
      dispatchResponseMessage({
        response: { error: { message: error.message || 'Failed to save contract' } },
        entity: 'Contract'
      });
    }
  };

  const handleStepChange = async (current: number) => {
    if (mode === Mode.Edit && initialStep === ContractInformationStep.CONTRACT_DETAILS) {
      return; // Prevent step change in edit mode
    }

    const targetStep = Object.values(ContractInformationStep)[current];
    const currentStepIndex = Object.values(ContractInformationStep).indexOf(currentStep);
    const targetStepIndex = Object.values(ContractInformationStep).indexOf(targetStep);
    const isNavigatingBackward = targetStepIndex < currentStepIndex;

    // Save form data when navigating from form steps
    if ([ContractInformationStep.GENERAL, ContractInformationStep.CONTRACT_DETAILS].includes(currentStep)) {
      try {
        await contractForm.validateFields();
        await handleSubmit();
        onRefetchData?.();
      } catch (error) {
        console.error('Step change validation error:', error);
        // Only block navigation if moving forward, allow backward navigation even with validation errors
        if (!isNavigatingBackward) {
          dispatchResponseMessage({
            response: { error: { message: 'Please fill all required fields' } },
            entity: 'Contract'
          });
          return; // Prevent navigation only for forward movement
        } else {
          // For backward navigation, log warning but continue
          console.warn('Validation failed during backward navigation, but allowing navigation to continue:', error);
        }
      }
    }

    // Navigate to the target step
    setCurrentStep(targetStep);

    // If navigating to a form step, ensure the form is populated with saved data
    if ([ContractInformationStep.GENERAL, ContractInformationStep.CONTRACT_DETAILS].includes(targetStep)) {
      // Use the most current data available
      const currentData = updatedInformation || editedData;
      if (currentData) {
        // Small delay to ensure step change completes before setting form values
        setTimeout(() => {
          handleSetFieldsValue(currentData);
        }, 100);
      }
    }

    // Special handling for DocuSign step
    if (targetStep === ContractInformationStep.DOCUSIGN) {
      agreementsByContractIdQuery.refetch();
    }
  };

  const handleNextStep = async () => {
    if (mode === Mode.Edit && initialStep === ContractInformationStep.CONTRACT_DETAILS) {
      return; // Prevent navigation to next step in edit mode
    }

    try {
      await contractForm.validateFields();
      const stepMap: Record<string, ContractInformationStep> = {
        [ContractInformationStep.GENERAL]: ContractInformationStep.CONTRACT_DETAILS,
        [ContractInformationStep.CONTRACT_DETAILS]: ContractInformationStep.GENERATE_DOC,
        [ContractInformationStep.GENERATE_DOC]: ContractInformationStep.SEND_FOR_REVIEW,
        [ContractInformationStep.SEND_FOR_REVIEW]: ContractInformationStep.DOCUSIGN
      };
      setCurrentStep(stepMap[currentStep]);
      if (currentStep === ContractInformationStep.GENERAL || currentStep === ContractInformationStep.CONTRACT_DETAILS) {
        await handleSubmit();
        onRefetchData?.();
        return;
      }

      if (currentStep === ContractInformationStep.DOCUSIGN) {
        agreementsByContractIdQuery.refetch();
      }
    } catch (error) {
      console.error('Next step validation error:', error);
      dispatchResponseMessage({
        response: { error: { message: 'Please fill all required fields' } },
        entity: 'Contract'
      });
    }
  };

  const handleBackStep = async () => {
    if (mode === Mode.Edit && initialStep === ContractInformationStep.CONTRACT_DETAILS) {
      return; // Prevent navigation to previous step in edit mode
    }

    const stepMap: Record<string, ContractInformationStep> = {
      [ContractInformationStep.CONTRACT_DETAILS]: ContractInformationStep.GENERAL,
      [ContractInformationStep.GENERATE_DOC]: ContractInformationStep.CONTRACT_DETAILS,
      [ContractInformationStep.SEND_FOR_REVIEW]: ContractInformationStep.GENERATE_DOC,
      [ContractInformationStep.DOCUSIGN]: ContractInformationStep.SEND_FOR_REVIEW
    };

    // Save form data if navigating from a form step - but don't block navigation on validation errors
    if ([ContractInformationStep.GENERAL, ContractInformationStep.CONTRACT_DETAILS].includes(currentStep)) {
      try {
        // Try to validate and save, but don't block navigation if it fails
        await contractForm.validateFields();
        await handleSubmit();
        onRefetchData?.();
      } catch (error) {
        // Log the error but don't prevent navigation
        console.warn('Validation failed during backward navigation, but allowing navigation to continue:', error);
        // Optionally show a warning message instead of blocking
        // dispatchResponseMessage({
        //   response: { error: { message: 'Some fields may have validation errors' } },
        //   entity: 'Contract'
        // });
      }
    }

    // Navigate to previous step regardless of validation results
    const previousStep = stepMap[currentStep];
    setCurrentStep(previousStep);

    // If navigating back to a form step, ensure the form is populated with saved data
    if ([ContractInformationStep.GENERAL, ContractInformationStep.CONTRACT_DETAILS].includes(previousStep)) {
      // Use the most current data available
      const currentData = updatedInformation || editedData;
      if (currentData) {
        // Small delay to ensure step change completes before setting form values
        setTimeout(() => {
          handleSetFieldsValue(currentData);
        }, 100);
      }
    }
  };
  // eslint-disable-next-line no-unused-vars

  // Derive display name for the contract type
  const contractTypeDisplayNameMemo = React.useMemo(() => {
    if (typeDisplayName) {
      return typeDisplayName;
    }
    const contractTypeValue = updatedInformation?.type || editedData?.type || contractType;
    const typeOptions = selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.type] || [];
    const matchingOption = typeOptions.find((opt: any) => opt.selectValue === contractTypeValue);
    return matchingOption?.displayName || contractTypeValue || 'Untitled Contract';
  }, [typeDisplayName, updatedInformation, editedData, contractType, selectOptionsQuery?.data]);

  // Derive account name based on accountId
  const accountName = React.useMemo(() => {
    if (accountId) {
      const accountOptions = allAccountsQuery?.data?.data || [];
      const matchingAccount = accountOptions.find((acc: any) => acc.id === accountId);
      return matchingAccount?.name || 'No Account Selected';
    }
    return updatedInformation?.accountName || editedData?.accountName || 'No Account Selected';
  }, [accountId, allAccountsQuery?.data, updatedInformation, editedData]);

  const modalTitles = React.useMemo(() => {
    // Only show "Contract" and "Create" in GENERAL step when creating a contract
    if (mode === Mode.Create && currentStep === ContractInformationStep.GENERAL) {
      return ['Contract', 'Create'];
    }
    // For other steps or edit mode, include the contract type and account name
    return ['Contract', mode === Mode.Create ? 'Create' : 'Edit', `${contractTypeDisplayNameMemo} - ${accountName}`];
  }, [mode, currentStep, contractTypeDisplayNameMemo, accountName]);

  const maxHeight = `calc(100vh - 190px - 38px - ${includes([ContractInformationStep.GENERATE_DOC, ContractInformationStep.SEND_FOR_REVIEW], currentStep) ? 0 : 46}px)`;

  if (
    contractDefQuery.isFetching &&
    allAccountsQuery.isFetching &&
    allProductsQuery.isFetching &&
    selectOptionsQuery.isFetching
  )
    return <SkeletonRows />;

  const handleFormValuesChange = (changedValues: any) => {
    if (currentStep === ContractInformationStep.CONTRACT_DETAILS) {
      // Sync contract end date with expiration date
      if (changedValues.contractEndDate) {
        contractForm.setFieldValue('expirationDate', changedValues.contractEndDate);
      }

      // Auto-populate counterparty reviewer email when reviewer name is selected
      if (changedValues.counterpartyReviewerName && accountRelatedEntities) {
        const selectedContact = accountRelatedEntities.find(
          (contact: any) => contact.id === changedValues.counterpartyReviewerName
        );
        if (selectedContact && selectedContact.email) {
          contractForm.setFieldValue('counterpartyReviewerEmail', selectedContact.email);
        }
      }

      // Auto-populate counterparty signer email and title when signer name is selected
      if (changedValues.counterpartySignerName && accountRelatedEntities) {
        const selectedContact = accountRelatedEntities.find(
          (contact: any) => contact.id === changedValues.counterpartySignerName
        );
        if (selectedContact) {
          if (selectedContact.email) {
            contractForm.setFieldValue('counterpartySignerEmail', selectedContact.email);
          }
          if (selectedContact.title) {
            contractForm.setFieldValue('counterpartySignerTitle', selectedContact.title);
          }
        }
      }
    }
  };

  return (
    <Modal width={980} open={open} title={generateModalTitle(modalTitles)} onCancel={handleCancel} footer={null}>
      {/* Conditionally render Steps component only when not in edit mode with CONTRACT_DETAILS */}
      {!(mode === Mode.Edit && initialStep === ContractInformationStep.CONTRACT_DETAILS) && (
        <Steps
          size="small"
          current={Object.values(ContractInformationStep).indexOf(currentStep)}
          items={Object.values(ContractInformationStep).map((step) => ({ title: step }))}
          className="px-[10%] mb-4"
          onChange={handleStepChange}
        />
      )}

      {[ContractInformationStep.GENERAL, ContractInformationStep.CONTRACT_DETAILS].includes(currentStep) && (
        <div style={{ maxHeight, overflowY: 'auto' }}>
          <Form
            form={contractForm}
            fields={contractMetadata}
            hideBtns
            onFinish={handleSubmit}
            onValuesChange={handleFormValuesChange}
          />
        </div>
      )}
      {currentStep === ContractInformationStep.GENERATE_DOC && updatedInformation && (
        <GenerateDocumentModal
          open
          isModal={false}
          contract={updatedInformation || editedData}
          entityId={updatedInformation.id}
          templateType="Contract"
          handleCancel={handleCancel}
          handleNextStep={async () => {
            await triggerPreprocessContract(updatedInformation.id);
            handleNextStep();
          }}
          handleBackStep={handleBackStep}
        />
      )}

      {currentStep === ContractInformationStep.SEND_FOR_REVIEW && updatedInformation && (
        <div style={{ height: maxHeight, overflowY: 'auto' }}>
          <SendToReviewModal
            open
            isModal={false}
            contract={updatedInformation}
            handleCancel={handleCancel}
            handleNextStep={() => setCurrentStep(ContractInformationStep.DOCUSIGN)}
            handleBackStep={handleBackStep}
            handlePreviewFile={(id, tab) => handlePreviewFile(id, tab)}
          />
        </div>
      )}

      {currentStep === ContractInformationStep.DOCUSIGN && updatedInformation && (
        <ContractDocSignStep contract={updatedInformation} />
      )}

      {![ContractInformationStep.GENERATE_DOC, ContractInformationStep.SEND_FOR_REVIEW].includes(currentStep) && (
        <div className="mt-3">
          <StepButtons
            loading={PostingContract}
            onNext={
              currentStep !== ContractInformationStep.DOCUSIGN &&
              !(mode === Mode.Edit && initialStep === ContractInformationStep.CONTRACT_DETAILS)
                ? handleNextStep
                : undefined
            }
            onCancel={handleCancel}
            onBack={
              currentStep !== ContractInformationStep.GENERAL &&
              !(mode === Mode.Edit && initialStep === ContractInformationStep.CONTRACT_DETAILS)
                ? handleBackStep
                : undefined
            }
            buttons={[
              <Button key="save" onClick={handleSave} loading={PostingContract}>
                Save
              </Button>
            ]}
          />
        </div>
      )}
    </Modal>
  );
};

export default ContractFormModal;
